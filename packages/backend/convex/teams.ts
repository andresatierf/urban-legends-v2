import { can, displayName, TEAM_NAME_MAX } from "@urban-legends/domain";
import { v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { DatabaseReader, MutationCtx, QueryCtx } from "./_generated/server";
import { callerGrants, require } from "./authority";
import { grantsFor, viewerId } from "./competitions";
import { deleteTeamEntries, departTeamEntries } from "./entries";
import { mutation, type ObservedMutationCtx, oneOfMany, query } from "./functions";
import { withdrawTeamClaims } from "./missionClaims";
import { notify } from "./notifications";
import { refuse } from "./refusals";
import { endStint, type LeftCause, resolveJoinRequest } from "./teamTransitions";
import { visibleTeam } from "./visibleTeam";
import { matchesInviteeQuery, requireUser, userIdentity } from "./users";

// Team creation and the Team reads. Unlike the Competition reads these refuse:
// a Competition or Team the caller may not see is `notFound`, never null.
// Roster changes (edit, leave, remove, transfer, soft-delete) are allowed until
// the Competition has ended, and refused `competitionEnded` after.

// A Team's live stints. A Team holds a handful of rows, so they are collected
// and filtered here rather than with a query `.filter()`.
export async function liveRoster(db: DatabaseReader, teamId: Id<"teams">) {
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

// The `acceptedElsewhere` cascade: a User who is now on a Team has every other
// pending request and invite in the Competition cancelled by the system,
// silently. `exceptId` is the row being accepted, which is left alone.
export async function cancelOtherPending(
  ctx: ObservedMutationCtx,
  userId: Id<"users">,
  competitionId: Id<"competitions">,
  now: number,
  exceptId?: Id<"joinRequests">,
) {
  const pending = (
    await ctx.db
      .query("joinRequests")
      .withIndex("by_user_and_status", (q) => q.eq("userId", userId).eq("status", "pending"))
      .collect()
  ).filter((row) => row.competitionId === competitionId && row._id !== exceptId);
  // `respondedAt` and `respondedBy` stay absent on a system resolution.
  for (const row of pending) {
    await resolveJoinRequest(oneOfMany(ctx), row, now, {
      status: "cancelled",
      resolutionReason: "acceptedElsewhere",
    });
  }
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
    await requireJoinable(ctx, user._id, competition);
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

    ctx.event.set({ team_id: teamId, join_policy: joinPolicy });
    ctx.event.queue("team_created", {
      team_id: teamId,
      join_policy: joinPolicy,
      competition_id: competitionId,
    });

    await cancelOtherPending(ctx, user._id, competitionId, now);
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
    const { team, competition } = await visibleTeam(ctx, teamId);
    const { deletedAt } = team;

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

// Soft-deletes the Team at `at`: ends every live stint, cancels the Team's
// pending JoinRequests and deletes its open Entries with their Evidence, silently
// and in the same mutation. Shared by the manager's delete, a solo Captain's
// disband and the User deletion cascade, which passes no `deletedBy`. `cause` is why the
// stints ended. Ledger rows are never touched. The caller notifies.
export async function softDeleteTeam(
  ctx: ObservedMutationCtx,
  team: Doc<"teams">,
  deletedBy: Id<"users"> | undefined,
  at: number,
  cause: LeftCause,
): Promise<void> {
  await ctx.db.patch(team._id, {
    deletedAt: at,
    updatedAt: at,
    ...(deletedBy !== undefined && { deletedBy }),
  });
  for (const member of await liveRoster(ctx.db, team._id)) {
    await endStint(oneOfMany(ctx), member, cause, at);
  }
  ctx.event.set({ team_id: team._id, cause, team_deleted: true });

  const pending = (
    await ctx.db
      .query("joinRequests")
      .withIndex("by_team", (q) => q.eq("teamId", team._id))
      .collect()
  ).filter((row) => row.status === "pending");
  // `respondedAt` and `respondedBy` stay absent on a system resolution.
  for (const row of pending) {
    await resolveJoinRequest(oneOfMany(ctx), row, at, {
      status: "cancelled",
      resolutionReason: "teamDeleted",
    });
  }
  await deleteTeamEntries(ctx, team._id, deletedBy);
  await withdrawTeamClaims(ctx, team._id);
}

// The caller starts on a Team only while its Competition takes registrations and
// they are on no Team in it. A draft they may not see is absent.
export async function requireJoinable(
  ctx: QueryCtx,
  userId: Id<"users">,
  competition: Doc<"competitions">,
) {
  const grants = await callerGrants(ctx, userId, competition._id);
  if (competition.status === "draft" && !can(grants, "viewDraft")) return refuse("notFound");
  if (competition.status !== "registration") refuse("registrationClosed");
  if (grants.teamMember !== undefined) refuse("alreadyOnTeam");
}

// The Team a Captain act targets, once `require(ctx, "captainTeam", …)` has
// passed. A soft-deleted Team has no live Captain, so only an Admin reaches the
// `notFound`.
async function captainedTeam(ctx: MutationCtx, teamId: Id<"teams">) {
  const actor = await require(ctx, "captainTeam", { teamId });
  const team = await ctx.db.get("teams", teamId);
  const competition = team === null ? null : await ctx.db.get("competitions", team.competitionId);
  if (team === null || competition === null) return refuse("notFound");
  if (competition.status === "ended") refuse("competitionEnded");
  if (team.deletedAt !== undefined) refuse("notFound");
  return { actor, team };
}

async function refuseIfEnded(db: DatabaseReader, competitionId: Id<"competitions">) {
  if ((await db.get("competitions", competitionId))?.status === "ended") {
    refuse("competitionEnded");
  }
}

// The User's live stint on the Team, if any.
async function liveStint(db: DatabaseReader, teamId: Id<"teams">, userId: Id<"users">) {
  return (
    await db
      .query("teamMembers")
      .withIndex("by_team_and_user", (q) => q.eq("teamId", teamId).eq("userId", userId))
      .collect()
  ).find((member) => member.leftAt === undefined);
}

// Edit Team: the name, under create's rules, and the joinPolicy. Silent.
export const update = mutation({
  args: {
    teamId: v.id("teams"),
    name: v.string(),
    joinPolicy: v.union(v.literal("open"), v.literal("closed")),
  },
  handler: async (ctx, { teamId, name: rawName, joinPolicy }): Promise<null> => {
    const { team } = await captainedTeam(ctx, teamId);
    const name = await validatedTeamName(ctx.db, team.competitionId, rawName, teamId);

    await ctx.db.patch(teamId, { name, joinPolicy, updatedAt: Date.now() });
    return null;
  },
});

// The caller ends their own stint. A Captain must transfer first, unless they
// are the last one on the Team: then leaving disbands it, silently.
export const leave = mutation({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }): Promise<null> => {
    const user = await requireUser(ctx);
    ctx.event.set({ team_id: teamId });
    const team = await ctx.db.get("teams", teamId);
    if (team === null) return refuse("notFound");
    await callerGrants(ctx, user._id, team.competitionId);
    const stint = await liveStint(ctx.db, teamId, user._id);
    if (stint === undefined) return refuse("notFound");
    await refuseIfEnded(ctx.db, team.competitionId);

    const now = Date.now();
    if (stint.role === "captain") {
      const roster = await liveRoster(ctx.db, teamId);
      if (roster.length > 1) refuse("captainMustTransfer");
      await softDeleteTeam(ctx, team, user._id, now, "left");
      return null;
    }

    await endStint(ctx, stint, "left", now);
    await departTeamEntries(ctx, teamId, user._id, user._id);
    const captain = (await liveRoster(ctx.db, teamId)).find((member) => member.role === "captain");
    await notify(ctx, {
      competitionId: team.competitionId,
      actorId: user._id,
      recipients: captain === undefined ? [] : [captain.userId],
      event: { kind: "memberLeft", teamId, userId: user._id },
    });
    return null;
  },
});

// The Captain's acts on one of the Team's members.
const teamMemberArgs = { teamId: v.id("teams"), userId: v.id("users") };

// The Captain ends a member's stint. The Captain cannot be removed: captaincy
// transfers first.
export const removeMember = mutation({
  args: teamMemberArgs,
  handler: async (ctx, { teamId, userId }): Promise<null> => {
    const { actor, team } = await captainedTeam(ctx, teamId);
    const stint = await liveStint(ctx.db, teamId, userId);
    if (stint === undefined) return refuse("notFound");
    if (stint.role === "captain") refuse("forbidden");

    const now = Date.now();
    await endStint(ctx, stint, "removed", now);
    await departTeamEntries(ctx, teamId, userId, actor._id);
    await notify(ctx, {
      competitionId: team.competitionId,
      actorId: actor._id,
      recipients: [userId],
      event: { kind: "memberRemoved", teamId },
    });
    return null;
  },
});

// Hands captaincy to a live member. The Captain demoted is read from the roster,
// not from the actor, so an Admin's transfer still leaves exactly one.
export const transferCaptaincy = mutation({
  args: teamMemberArgs,
  handler: async (ctx, { teamId, userId }): Promise<null> => {
    const { actor, team } = await captainedTeam(ctx, teamId);
    const roster = await liveRoster(ctx.db, teamId);
    const target = roster.find((member) => member.userId === userId);
    if (target === undefined || target.role !== "member") return refuse("notFound");

    const now = Date.now();
    for (const member of roster.filter((row) => row.role === "captain")) {
      await ctx.db.patch(member._id, { role: "member", updatedAt: now });
    }
    await ctx.db.patch(target._id, { role: "captain", updatedAt: now });
    await notify(ctx, {
      competitionId: team.competitionId,
      actorId: actor._id,
      recipients: [userId],
      event: { kind: "captaincyTransferred", teamId },
    });
    return null;
  },
});

// A Competition manager deletes a Team. Its live members are told before their
// stints end; deleting an already-deleted Team is a no-op.
export const softDelete = mutation({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }): Promise<null> => {
    ctx.event.set({ team_id: teamId });
    const team = await ctx.db.get("teams", teamId);
    if (team === null) return refuse("notFound");
    const actor = await require(ctx, "manageCompetition", { competitionId: team.competitionId });
    await refuseIfEnded(ctx.db, team.competitionId);
    if (team.deletedAt !== undefined) return null;

    const roster = await liveRoster(ctx.db, teamId);
    await notify(ctx, {
      competitionId: team.competitionId,
      actorId: actor._id,
      recipients: roster.map((member) => member.userId),
      event: { kind: "teamDeleted", teamId },
    });
    await softDeleteTeam(ctx, team, actor._id, Date.now(), "team_deleted");
    return null;
  },
});

// The User deletion cascade's Teams leg, at the deletion instant and with no
// actor, per docs/storage-schema.md §User deletion cascade. Ended Competitions are
// skipped: their history is frozen. A member's stint ends and the Captain is
// told `memberLeft`. A Captain hands captaincy to the longest-tenured live member,
// who is told `captaincyTransferred` and `memberLeft`; a solo Captain's Team is
// soft-deleted. Then the User's own pending JoinRequests, either direction, are
// cancelled silently. Invites they sent as Captain name someone else and are kept.
export async function leaveTeamsOnDeletion(
  ctx: ObservedMutationCtx,
  userId: Id<"users">,
  at: number,
): Promise<void> {
  const stints = (
    await ctx.db
      .query("teamMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect()
  ).filter((stint) => stint.leftAt === undefined);

  for (const stint of stints) await leaveTeamOnDeletion(oneOfMany(ctx), stint, at);

  // Read after the stints, so a solo Captain's own-Team rows keep `teamDeleted`.
  const pending = await ctx.db
    .query("joinRequests")
    .withIndex("by_user_and_status", (q) => q.eq("userId", userId).eq("status", "pending"))
    .collect();
  for (const row of pending) {
    if ((await ctx.db.get("competitions", row.competitionId))?.status === "ended") continue;
    // `respondedAt` and `respondedBy` stay absent on a system resolution.
    await resolveJoinRequest(oneOfMany(ctx), row, at, {
      status: "cancelled",
      resolutionReason: "userDeleted",
    });
  }
}

// One live stint's leg of the cascade; an ended Competition's or a deleted
// Team's stint is left as it is.
async function leaveTeamOnDeletion(
  ctx: ObservedMutationCtx,
  stint: Doc<"teamMembers">,
  at: number,
) {
  if ((await ctx.db.get("competitions", stint.competitionId))?.status === "ended") return;
  const team = await ctx.db.get("teams", stint.teamId);
  if (team === null || team.deletedAt !== undefined) return;
  const { competitionId } = team;
  const memberLeft = { kind: "memberLeft" as const, teamId: team._id, userId: stint.userId };

  if (stint.role === "member") {
    await endStint(ctx, stint, "user_deleted", at);
    const captain = (await liveRoster(ctx.db, team._id)).find(
      (member) => member.role === "captain",
    );
    await notify(ctx, {
      competitionId,
      recipients: captain === undefined ? [] : [captain.userId],
      event: memberLeft,
    });
    return;
  }

  const others = (await liveRoster(ctx.db, team._id)).filter((member) => member._id !== stint._id);
  const successor = others.sort(rosterOrder)[0];
  if (successor === undefined) {
    await softDeleteTeam(ctx, team, undefined, at, "user_deleted");
    return;
  }
  await ctx.db.patch(successor._id, { role: "captain", updatedAt: at });
  await endStint(ctx, stint, "user_deleted", at);
  for (const event of [{ kind: "captaincyTransferred" as const, teamId: team._id }, memberLeft]) {
    await notify(ctx, { competitionId, recipients: [successor.userId], event });
  }
}

// A Team's pending JoinRequests for its Captain, in creation order: the
// requests Users sent and the invites the Team sent. A soft-deleted Team is
// `notFound`, an Admin included.
export const requests = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    await require(ctx, "captainTeam", { teamId });
    const team = await ctx.db.get("teams", teamId);
    if (team === null || team.deletedAt !== undefined) return refuse("notFound");

    const pending = (
      await ctx.db
        .query("joinRequests")
        .withIndex("by_team", (q) => q.eq("teamId", teamId))
        .collect()
    ).filter((row) => row.status === "pending");
    const entry = async (row: Doc<"joinRequests">) => ({
      joinRequestId: row._id,
      userId: row.userId,
      user: userIdentity(await ctx.db.get("users", row.userId)),
      ...(row.message !== undefined && { message: row.message }),
      expiresAt: row.expiresAt,
      createdBy: row.createdBy,
    });

    return {
      requests: await Promise.all(pending.filter((row) => row.initiator === "user").map(entry)),
      invites: await Promise.all(pending.filter((row) => row.initiator === "team").map(entry)),
    };
  },
});

const INVITEE_SEARCH_LIMIT = 20;

// Live Users a Captain may invite: not deleted and without a live stint in the
// Competition, matched by `matchesInviteeQuery`. Only the id and display name
// leave, never an email. Hundreds of Users at most, so the full scan is fine.
export const searchInvitees = query({
  args: { teamId: v.id("teams"), query: v.string() },
  handler: async (ctx, { teamId, query }) => {
    await require(ctx, "captainTeam", { teamId });
    if (query.trim() === "") return [];

    const team = await ctx.db.get("teams", teamId);
    if (team === null) return refuse("notFound");
    const teams = await ctx.db
      .query("teams")
      .withIndex("by_competition", (q) => q.eq("competitionId", team.competitionId))
      .collect();
    const playing = new Set<Id<"users">>();
    for (const { _id } of teams) {
      for (const member of await liveRoster(ctx.db, _id)) playing.add(member.userId);
    }

    return (await ctx.db.query("users").collect())
      .filter(
        (user) =>
          user.deletedAt === undefined &&
          !playing.has(user._id) &&
          matchesInviteeQuery(user, query),
      )
      .slice(0, INVITEE_SEARCH_LIMIT)
      .map(({ _id, email, firstName, lastName }) => ({
        userId: _id,
        displayName: displayName({ email, firstName, lastName }),
      }));
  },
});
