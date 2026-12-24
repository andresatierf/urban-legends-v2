import { v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { DatabaseReader } from "./_generated/server";
import { require } from "./authority";
import { internalMutation, mutation, query } from "./functions";
import { notify } from "./notifications";
import { refuse } from "./refusals";
import { findByClerkUserId, matchesUserQuery, userEntry } from "./users";

// Who holds a SystemRole, and the Admin's writes to it. Every public function
// needs grantSystemRole. A role row is one stint: a revoke patches the live row
// and a later grant inserts a new one, so history is never rewritten.

const roleValidator = v.union(v.literal("admin"), v.literal("organizer"));

type SystemRole = Doc<"systemRoles">["role"];

async function liveRole(
  db: DatabaseReader,
  userId: Id<"users">,
  role: SystemRole,
): Promise<Doc<"systemRoles"> | undefined> {
  return (
    await db
      .query("systemRoles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect()
  ).find((row) => row.role === role && row.revokedAt === undefined);
}

// Makes the first Admin, since only an Admin may grant a SystemRole. Run by hand
// from the CLI once the User has signed in; refused once any live Admin exists,
// so it cannot be used to mint a second one. The new Admin is notified.
export const bootstrapAdmin = internalMutation({
  args: { clerkUserId: v.string() },
  handler: async (ctx, { clerkUserId }) => {
    const user = await findByClerkUserId(ctx.db, clerkUserId);
    if (user === null) return refuse("notFound");
    if (user.deletedAt !== undefined) return refuse("userDeleted");

    const admins = await ctx.db
      .query("systemRoles")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .collect();
    if (admins.some((row) => row.revokedAt === undefined)) return refuse("forbidden");

    const id = await ctx.db.insert("systemRoles", {
      userId: user._id,
      role: "admin",
      createdBy: user._id,
      updatedAt: Date.now(),
    });
    // No actor: the grant is the system's, made from the CLI.
    await notify(ctx, {
      recipients: [user._id],
      event: { kind: "roleGranted", grant: { scope: "system", role: "admin" } },
    });
    return id;
  },
});

// Every live User with their live SystemRoles, in index order, optionally
// narrowed by the User search rule. A blank query lists everyone, so a cleared
// search box shows the full list. Admins only and hundreds of Users at most, so
// both tables are scanned once and there is no cap.
export const listUsers = query({
  args: { query: v.optional(v.string()) },
  handler: async (ctx, { query }) => {
    await require(ctx, "grantSystemRole");
    const search = query !== undefined && query.trim() !== "" ? query : undefined;

    const rolesByUser = new Map<Id<"users">, SystemRole[]>();
    for (const row of await ctx.db.query("systemRoles").collect()) {
      if (row.revokedAt !== undefined) continue;
      rolesByUser.set(row.userId, [...(rolesByUser.get(row.userId) ?? []), row.role]);
    }

    return (await ctx.db.query("users").collect())
      .filter(
        (user) =>
          user.deletedAt === undefined && (search === undefined || matchesUserQuery(user, search)),
      )
      .map((user) => ({ ...userEntry(user), systemRoles: rolesByUser.get(user._id) ?? [] }));
  },
});

// Grants a role. Repeating a role already held writes nothing. The notification
// goes to the User, never to an Admin acting on themselves.
export const grant = mutation({
  args: { userId: v.id("users"), role: roleValidator },
  handler: async (ctx, { userId, role }) => {
    const actor = await require(ctx, "grantSystemRole");
    const user = await ctx.db.get("users", userId);
    if (user === null) return refuse("notFound");
    if (user.deletedAt !== undefined) return refuse("userDeleted");

    if ((await liveRole(ctx.db, userId, role)) !== undefined) return;

    await ctx.db.insert("systemRoles", {
      userId,
      role,
      createdBy: actor._id,
      updatedAt: Date.now(),
    });
    await notify(ctx, {
      actorId: actor._id,
      recipients: [userId],
      event: { kind: "roleGranted", grant: { scope: "system", role } },
    });
  },
});

// Revokes the live role, if any. An Admin may not revoke their own Admin role,
// but may revoke any other Admin's, even the last one's.
export const revoke = mutation({
  args: { userId: v.id("users"), role: roleValidator },
  handler: async (ctx, { userId, role }) => {
    const actor = await require(ctx, "grantSystemRole");
    if (role === "admin" && userId === actor._id) return refuse("forbidden");

    const live = await liveRole(ctx.db, userId, role);
    if (live === undefined) return;

    const now = Date.now();
    await ctx.db.patch(live._id, { revokedAt: now, revokedBy: actor._id, updatedAt: now });
    await notify(ctx, {
      actorId: actor._id,
      recipients: [userId],
      event: { kind: "roleRevoked", grant: { scope: "system", role } },
    });
  },
});
