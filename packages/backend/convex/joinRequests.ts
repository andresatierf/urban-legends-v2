import { JOIN_MESSAGE_MAX, JOIN_REQUEST_TTL_MS } from "@urban-legends/domain";
import { v } from "convex/values";

import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import type { DatabaseReader } from "./_generated/server";
import { callerGrants, loadGrants, require } from "./authority";
import { internalMutation, mutation, type ObservedMutationCtx } from "./functions";
import { notify } from "./notifications";
import { refuse } from "./refusals";
import { cancelOtherPending, liveRoster, requireJoinable } from "./teams";
import { joinRequestCreated, joinRequestFields, resolveJoinRequest } from "./teamTransitions";
import { requireUser } from "./users";

// The JoinRequest lifecycle: a User's request to join a Team, a Team's invite
// to a User, and their resolution. Each refusal list runs in the order
// docs/storage-schema.md §`joinRequests` gives. A pending row expires through
// the `expire` its creation scheduled, so every read trusts `status`.

// A live Team and its Competition, else `notFound`. An Admin holds
// `captainTeam` on a soft-deleted Team, so the Team-side paths check here too.
async function liveTeam(db: DatabaseReader, teamId: Id<"teams">) {
  const team = await db.get("teams", teamId);
  const competition = team === null ? null : await db.get("competitions", team.competitionId);
  if (team === null || team.deletedAt !== undefined || competition === null) {
    return refuse("notFound");
  }
  return { team, competition };
}

// The trimmed message, or undefined when it is absent or blank.
function validatedMessage(raw: string | undefined): string | undefined {
  const message = raw?.trim();
  if (message === undefined || message === "") return undefined;
  if (message.length > JOIN_MESSAGE_MAX) refuse("invalidMessage");
  return message;
}

function captainOf(roster: Doc<"teamMembers">[]): Id<"users"> | undefined {
  return roster.find((member) => member.role === "captain")?.userId;
}

async function pendingFor(db: DatabaseReader, teamId: Id<"teams">, userId: Id<"users">) {
  return db
    .query("joinRequests")
    .withIndex("by_team_and_user_and_status", (q) =>
      q.eq("teamId", teamId).eq("userId", userId).eq("status", "pending"),
    )
    .first();
}

// The rest of the creation refusals both directions share, then the insert and
// its scheduled expiry.
async function open(
  ctx: ObservedMutationCtx,
  {
    team,
    competition,
    userId,
    initiator,
    rawMessage,
    actorId,
  }: {
    team: Doc<"teams">;
    competition: Doc<"competitions">;
    userId: Id<"users">;
    initiator: Doc<"joinRequests">["initiator"];
    rawMessage: string | undefined;
    actorId: Id<"users">;
  },
): Promise<{ joinRequestId: Id<"joinRequests">; roster: Doc<"teamMembers">[] }> {
  if ((await pendingFor(ctx.db, team._id, userId)) !== null) refuse("requestPending");
  const roster = await liveRoster(ctx.db, team._id);
  if (roster.length >= competition.config.teamSize.max) refuse("teamFull");
  const message = validatedMessage(rawMessage);

  const now = Date.now();
  const expiresAt = now + JOIN_REQUEST_TTL_MS;
  const joinRequestId = await ctx.db.insert("joinRequests", {
    teamId: team._id,
    userId,
    competitionId: competition._id,
    initiator,
    status: "pending",
    ...(message !== undefined && { message }),
    expiresAt,
    createdBy: actorId,
    updatedAt: now,
  });
  await ctx.scheduler.runAt(expiresAt, internal.joinRequests.expire, { joinRequestId });
  joinRequestCreated(ctx, {
    _id: joinRequestId,
    teamId: team._id,
    initiator,
    competitionId: competition._id,
  });
  return { joinRequestId, roster };
}

// A User asks to join a Team. The live Captain is told.
export const request = mutation({
  args: { teamId: v.id("teams"), message: v.optional(v.string()) },
  handler: async (ctx, { teamId, message }): Promise<Id<"joinRequests">> => {
    const user = await requireUser(ctx);
    ctx.event.set({ team_id: teamId });
    const { team, competition } = await liveTeam(ctx.db, teamId);
    await requireJoinable(ctx, user._id, competition);
    if (team.joinPolicy === "closed") refuse("teamClosed");
    // Only a rejected request locks the User out; a declined invite does not.
    const rejected = await ctx.db
      .query("joinRequests")
      .withIndex("by_team_and_user_and_status", (q) =>
        q.eq("teamId", teamId).eq("userId", user._id).eq("status", "rejected"),
      )
      .collect();
    if (rejected.some((row) => row.initiator === "user")) refuse("requestRejected");

    const { joinRequestId, roster } = await open(ctx, {
      team,
      competition,
      userId: user._id,
      initiator: "user",
      rawMessage: message,
      actorId: user._id,
    });
    const captainId = captainOf(roster);
    await notify(ctx, {
      competitionId: competition._id,
      actorId: user._id,
      recipients: captainId === undefined ? [] : [captainId],
      event: { kind: "joinRequestReceived", joinRequestId, teamId, userId: user._id },
    });
    return joinRequestId;
  },
});

// A Team invites a User. Neither `joinPolicy` nor a rejected request blocks an
// invite. The invitee is told.
export const invite = mutation({
  args: { teamId: v.id("teams"), userId: v.id("users"), message: v.optional(v.string()) },
  handler: async (ctx, { teamId, userId, message }): Promise<Id<"joinRequests">> => {
    const actor = await require(ctx, "captainTeam", { teamId });
    const { team, competition } = await liveTeam(ctx.db, teamId);

    if (competition.status !== "registration") refuse("registrationClosed");
    const invitee = await ctx.db.get("users", userId);
    if (invitee === null) return refuse("notFound");
    if (invitee.deletedAt !== undefined) return refuse("userDeleted");
    if ((await loadGrants(ctx.db, userId, competition._id)).teamMember !== undefined) {
      refuse("alreadyOnTeam");
    }

    const { joinRequestId } = await open(ctx, {
      team,
      competition,
      userId,
      initiator: "team",
      rawMessage: message,
      actorId: actor._id,
    });
    await notify(ctx, {
      competitionId: competition._id,
      actorId: actor._id,
      recipients: [userId],
      event: { kind: "inviteReceived", joinRequestId, teamId },
    });
    return joinRequestId;
  },
});

// The caller, when they may act for `side` of a row: the Team side is
// `captainTeam` on its Team (the live Captain, whoever sent it, or an Admin);
// the User side is the prospective member alone, with no pass for an Admin.
async function actingFor(
  ctx: ObservedMutationCtx,
  row: Doc<"joinRequests">,
  side: Doc<"joinRequests">["initiator"],
): Promise<Doc<"users">> {
  if (side === "team") return require(ctx, "captainTeam", { teamId: row.teamId });
  const user = await requireUser(ctx);
  await callerGrants(ctx, user._id, row.competitionId);
  if (user._id !== row.userId) refuse("forbidden");
  return user;
}

// The pending row the caller may act on for `side`, in refusal order:
// `notFound`, then who may act, then `requestResolved`.
async function pendingRow(
  ctx: ObservedMutationCtx,
  joinRequestId: Id<"joinRequests">,
  side: (row: Doc<"joinRequests">) => Doc<"joinRequests">["initiator"],
) {
  const row = await ctx.db.get("joinRequests", joinRequestId);
  if (row === null) return refuse("notFound");
  ctx.event.set(joinRequestFields(row));
  const actor = await actingFor(ctx, row, side(row));
  if (row.status !== "pending") refuse("requestResolved");
  return { row, actor };
}

// The side that answers a row is the one that did not send it.
const answerer = (row: Doc<"joinRequests">) => (row.initiator === "user" ? "team" : "user");

// Accepts a pending row: the User joins the Team as a member, and their other
// pending rows in the Competition are cancelled silently. The other side is
// told, then the live roster.
export const accept = mutation({
  args: { joinRequestId: v.id("joinRequests") },
  handler: async (ctx, { joinRequestId }): Promise<null> => {
    const { row, actor } = await pendingRow(ctx, joinRequestId, answerer);
    const competition = await ctx.db.get("competitions", row.competitionId);
    if (competition === null) return refuse("notFound");

    if (competition.status !== "registration") refuse("registrationClosed");
    const now = Date.now();
    if (now >= row.expiresAt) refuse("requestExpired");
    if ((await loadGrants(ctx.db, row.userId, competition._id)).teamMember !== undefined) {
      refuse("alreadyOnTeam");
    }
    const roster = await liveRoster(ctx.db, row.teamId);
    if (roster.length >= competition.config.teamSize.max) refuse("teamFull");

    await resolveJoinRequest(ctx, row, now, {
      status: "accepted",
      respondedAt: now,
      respondedBy: actor._id,
    });
    await ctx.db.insert("teamMembers", {
      teamId: row.teamId,
      userId: row.userId,
      competitionId: competition._id,
      role: "member",
      joinedAt: now,
      createdBy: actor._id,
      updatedAt: now,
    });
    await cancelOtherPending(ctx, row.userId, competition._id, now, row._id);

    const { teamId, userId } = row;
    const captainId = captainOf(roster);
    await notify(
      ctx,
      row.initiator === "user"
        ? {
            competitionId: competition._id,
            actorId: actor._id,
            recipients: [userId],
            event: { kind: "joinRequestAccepted", teamId },
          }
        : {
            competitionId: competition._id,
            actorId: actor._id,
            recipients: captainId === undefined ? [] : [captainId],
            event: { kind: "inviteAccepted", teamId, userId },
          },
    );
    // `roster` was read before the insert, so the joiner is not in it.
    await notify(ctx, {
      competitionId: competition._id,
      actorId: actor._id,
      recipients: roster.map((member) => member.userId),
      event: { kind: "memberJoined", teamId, userId },
    });
    return null;
  },
});

// Rejects a request or declines an invite. A rejected request is told to the
// requester and locks them out of requesting that Team again; a declined
// invite is silent and locks nothing.
export const reject = mutation({
  args: { joinRequestId: v.id("joinRequests") },
  handler: async (ctx, { joinRequestId }): Promise<null> => {
    const { row, actor } = await pendingRow(ctx, joinRequestId, answerer);
    const now = Date.now();
    await resolveJoinRequest(ctx, row, now, {
      status: "rejected",
      respondedAt: now,
      respondedBy: actor._id,
    });
    if (row.initiator === "user") {
      await notify(ctx, {
        competitionId: row.competitionId,
        actorId: actor._id,
        recipients: [row.userId],
        event: { kind: "joinRequestRejected", teamId: row.teamId },
      });
    }
    return null;
  },
});

// Withdraws a pending row, by the side that sent it: the requester, or the
// Team's current Captain for an invite an earlier Captain may have sent.
// Silent.
export const cancel = mutation({
  args: { joinRequestId: v.id("joinRequests") },
  handler: async (ctx, { joinRequestId }): Promise<null> => {
    const { row, actor } = await pendingRow(ctx, joinRequestId, (r) => r.initiator);
    const now = Date.now();
    await resolveJoinRequest(ctx, row, now, {
      status: "cancelled",
      respondedAt: now,
      respondedBy: actor._id,
    });
    return null;
  },
});

// Scheduled at creation for `expiresAt`. A row resolved in the meantime is
// left alone. `respondedAt` records the expiry; `respondedBy` stays absent.
// Silent.
export const expire = internalMutation({
  args: { joinRequestId: v.id("joinRequests") },
  handler: async (ctx, { joinRequestId }): Promise<null> => {
    const row = await ctx.db.get("joinRequests", joinRequestId);
    if (row === null) return null;
    ctx.event.set(joinRequestFields(row));
    if (row.status !== "pending") return null;
    const now = Date.now();
    await resolveJoinRequest(ctx, row, now, { status: "expired", respondedAt: now });
    return null;
  },
});
