import { can, TEAM_NAME_MAX } from "@urban-legends/domain";
import { v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import { type DatabaseReader, mutation, query } from "./_generated/server";
import { loadGrants } from "./authority";
import { grantsFor, viewerId } from "./competitions";
import { refuse } from "./refusals";
import { requireUser, userIdentity } from "./users";

// Team creation and the Team reads. Unlike the Competition reads these refuse:
// a Competition or Team the caller may not see is `notFound`, never null.

// A Team's live stints. A Team holds a handful of rows, so they are collected
// and filtered here rather than with a query `.filter()`.
async function liveRoster(db: DatabaseReader, teamId: Id<"teams">) {
  return (
    await db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect()
  ).filter((member) => member.leftAt === undefined);
}

// The trimmed name, unless it is blank, too long, or another live Team of the
// Competition holds it. `excludeId` is the Team being renamed, which may keep
// its own name. A soft-deleted Team's name is free.
async function validatedTeamName(
  db: DatabaseReader,
  competitionId: Id<"competitions">,
  rawName: string,
  excludeId?: Id<"teams">,
): Promise<string> {
  const name = rawName.trim();
  if (name === "" || name.length > TEAM_NAME_MAX) refuse("invalidName");

  // Unique ignoring case and surrounding spaces. A Competition holds tens of
  // Teams: the full read is fine.
  const taken = (
    await db
      .query("teams")
      .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
      .collect()
  ).some(
    (team) =>
      team.deletedAt === undefined &&
      team._id !== excludeId &&
      team.name.trim().toLowerCase() === name.toLowerCase(),
  );
  if (taken) refuse("nameTaken");
  return name;
}

// Name order ignoring case, then creation order.
function byName(a: Doc<"teams">, b: Doc<"teams">): number {
  return (
    a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || a._creationTime - b._creationTime
  );
}

// The signed-in viewer's standing towards one Team, from their live stint and
// their JoinRequests in its Competition. A pending invite outranks a pending
// request, which outranks a request the Team rejected. A declined invite and a
// cancelled or expired row leave nothing.
function relation(
  team: Doc<"teams">,
  ownTeamId: Id<"teams"> | undefined,
  requests: Doc<"joinRequests">[],
) {
  if (ownTeamId === team._id) return { kind: "member" as const };

  const forTeam = requests.filter((row) => row.teamId === team._id);
  const invite = forTeam.find((row) => row.status === "pending" && row.initiator === "team");
  if (invite !== undefined) {
    return {
      kind: "invited" as const,
      joinRequestId: invite._id,
      expiresAt: invite.expiresAt,
      ...(invite.message !== undefined && { message: invite.message }),
    };
  }
  const request = forTeam.find((row) => row.status === "pending" && row.initiator === "user");
  if (request !== undefined) {
    return { kind: "requested" as const, joinRequestId: request._id, expiresAt: request.expiresAt };
  }
  if (forTeam.some((row) => row.status === "rejected" && row.initiator === "user")) {
    return { kind: "rejected" as const };
  }
  return { kind: "none" as const };
}

// Creates a Team during registration and makes the caller its Captain. Their
// other pending requests and invites in the Competition are cancelled by the
// system, silently: they are on a Team now.
export const create = mutation({
  args: {
    competitionId: v.id("competitions"),
    name: v.string(),
    joinPolicy: v.union(v.literal("open"), v.literal("closed")),
  },
  handler: async (ctx, { competitionId, name: rawName, joinPolicy }) => {
    const user = await requireUser(ctx);
    const competition = await ctx.db.get("competitions", competitionId);
    if (competition === null) return refuse("notFound");
    const grants = await loadGrants(ctx.db, user._id, competitionId);
    if (competition.status === "draft" && !can(grants, "viewDraft")) return refuse("notFound");

    if (competition.status !== "registration") refuse("registrationClosed");
    if (grants.teamMember !== undefined) refuse("alreadyOnTeam");
    const name = await validatedTeamName(ctx.db, competitionId, rawName);

    const now = Date.now();
    const teamId = await ctx.db.insert("teams", {
      competitionId,
      name,
      joinPolicy,
      createdBy: user._id,
      updatedAt: now,
    });
    await ctx.db.insert("teamMembers", {
      teamId,
      userId: user._id,
      competitionId,
      role: "captain",
      joinedAt: now,
      createdBy: user._id,
      updatedAt: now,
    });

    const pending = (
      await ctx.db
        .query("joinRequests")
        .withIndex("by_user_and_status", (q) => q.eq("userId", user._id).eq("status", "pending"))
        .collect()
    ).filter((row) => row.competitionId === competitionId);
    // `respondedAt` and `respondedBy` stay absent on a system resolution.
    for (const row of pending) {
      await ctx.db.patch(row._id, {
        status: "cancelled",
        resolutionReason: "acceptedElsewhere",
        updatedAt: now,
      });
    }
    return teamId;
  },
});

// A Competition's live Teams in name order, each with its Captain and head
// count. A signed-in viewer also gets their `relation` to each; its manager and
// an Admin also get the soft-deleted Teams.
export const listForViewer = query({
  args: { competitionId: v.id("competitions") },
  handler: async (ctx, { competitionId }) => {
    const userId = await viewerId(ctx);
    const grants = await grantsFor(ctx, userId, competitionId);
    const competition = await ctx.db.get("competitions", competitionId);
    if (competition === null) return refuse("notFound");
    if (competition.status === "draft" && !can(grants, "viewDraft")) return refuse("notFound");

    const all = (
      await ctx.db
        .query("teams")
        .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
        .collect()
    ).sort(byName);
    const requests =
      userId === null
        ? null
        : (
            await ctx.db
              .query("joinRequests")
              .withIndex("by_user", (q) => q.eq("userId", userId))
              .collect()
          ).filter((row) => row.competitionId === competitionId);

    const teams = await Promise.all(
      all
        .filter((team) => team.deletedAt === undefined)
        .map(async (team) => {
          const roster = await liveRoster(ctx.db, team._id);
          const captain = roster.find((member) => member.role === "captain");
          return {
            teamId: team._id,
            name: team.name,
            joinPolicy: team.joinPolicy,
            memberCount: roster.length,
            max: competition.config.teamSize.max,
            captain: userIdentity(captain ? await ctx.db.get("users", captain.userId) : null),
            ...(requests !== null && {
              relation: relation(team, grants.teamMember?.teamId, requests),
            }),
          };
        }),
    );

    return {
      teams,
      ...(can(grants, "manageCompetition") && {
        deleted: all.flatMap((team) =>
          team.deletedAt === undefined
            ? []
            : [
                {
                  teamId: team._id,
                  name: team.name,
                  joinPolicy: team.joinPolicy,
                  deletedAt: team.deletedAt,
                },
              ],
        ),
      }),
    };
  },
});

// Captain first, then by when each joined.
function rosterOrder(a: Doc<"teamMembers">, b: Doc<"teamMembers">): number {
  const byRole = Number(b.role === "captain") - Number(a.role === "captain");
  return byRole || a.joinedAt - b.joinedAt || a._creationTime - b._creationTime;
}

// One Team with its live roster. A soft-deleted Team is seen only by its
// Competition's manager and an Admin.
export const get = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    const team = await ctx.db.get("teams", teamId);
    const competition = team === null ? null : await ctx.db.get("competitions", team.competitionId);
    if (team === null || competition === null) return refuse("notFound");

    const grants = await grantsFor(ctx, await viewerId(ctx), competition._id);
    if (competition.status === "draft" && !can(grants, "viewDraft")) return refuse("notFound");
    const { deletedAt } = team;
    if (deletedAt !== undefined && !can(grants, "manageCompetition")) return refuse("notFound");

    const members = (await liveRoster(ctx.db, teamId)).sort(rosterOrder);
    const roster = await Promise.all(
      members.map(async (member) => ({
        userId: member.userId,
        user: userIdentity(await ctx.db.get("users", member.userId)),
        role: member.role,
        joinedAt: member.joinedAt,
      })),
    );

    return {
      teamId,
      competitionId: competition._id,
      name: team.name,
      joinPolicy: team.joinPolicy,
      memberCount: roster.length,
      teamSize: competition.config.teamSize,
      roster,
      ...(deletedAt !== undefined && { deletedAt }),
    };
  },
});
