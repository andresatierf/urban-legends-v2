import { displayName } from "@urban-legends/domain";
import { v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import { type DatabaseReader, mutation, type MutationCtx, query } from "./_generated/server";
import { require } from "./authority";
import { notify } from "./notifications";
import { refuse } from "./refusals";
import { matchesUserQuery } from "./users";

// Who holds a CompetitionRole, and the manager's writes to it. Every function
// needs manageCompetition, and none applies the ended freeze: roles stay
// editable once a Competition has ended. A role row is one stint: a change
// revokes the live row and inserts a new one, so history is never rewritten.

const roleValidator = v.union(v.literal("competition_manager"), v.literal("reviewer"));

const SEARCH_LIMIT = 20;

async function liveRoles(
  db: DatabaseReader,
  competitionId: Id<"competitions">,
): Promise<Doc<"competitionRoles">[]> {
  return (
    await db
      .query("competitionRoles")
      .withIndex("by_competition_and_user", (q) => q.eq("competitionId", competitionId))
      .collect()
  ).filter((row) => row.revokedAt === undefined);
}

async function liveRole(
  db: DatabaseReader,
  competitionId: Id<"competitions">,
  userId: Id<"users">,
): Promise<Doc<"competitionRoles"> | undefined> {
  return (
    await db
      .query("competitionRoles")
      .withIndex("by_competition_and_user", (q) =>
        q.eq("competitionId", competitionId).eq("userId", userId),
      )
      .collect()
  ).find((row) => row.revokedAt === undefined);
}

function revokeRow(ctx: MutationCtx, row: Doc<"competitionRoles">, actorId: Id<"users">) {
  const now = Date.now();
  return ctx.db.patch(row._id, { revokedAt: now, revokedBy: actorId, updatedAt: now });
}

function userEntry({ _id, email, firstName, lastName }: Doc<"users">) {
  return {
    userId: _id,
    displayName: displayName({ email, firstName, lastName }),
    ...(email !== undefined && { email }),
  };
}

// Every live role holder, in index order. The deletion cascade already revokes a
// deleted User's roles; one that slips through is skipped.
export const list = query({
  args: { competitionId: v.id("competitions") },
  handler: async (ctx, { competitionId }) => {
    await require(ctx, "manageCompetition", { competitionId });

    const entries = [];
    for (const row of await liveRoles(ctx.db, competitionId)) {
      const user = await ctx.db.get("users", row.userId);
      if (user === null || user.deletedAt !== undefined) continue;
      entries.push({ ...userEntry(user), role: row.role });
    }
    return entries;
  },
});

// Live Users matching the query, for the grant picker. Hundreds of Users at
// most, so the full scan is fine.
export const searchUsers = query({
  args: { competitionId: v.id("competitions"), query: v.string() },
  handler: async (ctx, { competitionId, query }) => {
    await require(ctx, "manageCompetition", { competitionId });
    if (query.trim() === "") return [];

    return (await ctx.db.query("users").collect())
      .filter((user) => user.deletedAt === undefined && matchesUserQuery(user, query))
      .slice(0, SEARCH_LIMIT)
      .map(userEntry);
  },
});

// Grants a role, or changes the one held. Repeating the held role writes nothing.
// The notification goes to the User, never to an actor acting on themselves.
export const set = mutation({
  args: { competitionId: v.id("competitions"), userId: v.id("users"), role: roleValidator },
  handler: async (ctx, { competitionId, userId, role }) => {
    const actor = await require(ctx, "manageCompetition", { competitionId });
    const user = await ctx.db.get("users", userId);
    if (user === null) return refuse("notFound");
    if (user.deletedAt !== undefined) return refuse("userDeleted");

    const live = await liveRole(ctx.db, competitionId, userId);
    if (live?.role === role) return;

    if (live !== undefined) await revokeRow(ctx, live, actor._id);
    await ctx.db.insert("competitionRoles", {
      userId,
      competitionId,
      role,
      createdBy: actor._id,
      updatedAt: Date.now(),
    });
    await notify(ctx, {
      competitionId,
      actorId: actor._id,
      recipients: [userId],
      event: { kind: "roleGranted", grant: { scope: "competition", role } },
    });
  },
});

// Revokes the live role, if any. No last-manager guard: a Competition may be
// left with none, and an Admin can still manage it.
export const revoke = mutation({
  args: { competitionId: v.id("competitions"), userId: v.id("users") },
  handler: async (ctx, { competitionId, userId }) => {
    const actor = await require(ctx, "manageCompetition", { competitionId });

    const live = await liveRole(ctx.db, competitionId, userId);
    if (live === undefined) return;

    await revokeRow(ctx, live, actor._id);
    await notify(ctx, {
      competitionId,
      actorId: actor._id,
      recipients: [userId],
      event: { kind: "roleRevoked", grant: { scope: "competition", role: live.role } },
    });
  },
});
