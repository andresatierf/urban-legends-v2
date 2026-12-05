import {
  can,
  type MissionDraft,
  missionIssues,
  type TeamClaimState,
  teamClaimState,
} from "@urban-legends/domain";
import { v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import { type DatabaseReader, mutation, type MutationCtx, query, type QueryCtx } from "./_generated/server";
import { require } from "./authority";
import { grantsFor, liveTeamsWithRosters, viewerId } from "./competitions";
import { notify } from "./notifications";
import { refuse } from "./refusals";
import { requireUser } from "./users";

// Missions: a Competition manager authors them and steps them through
// `draft → open → closed → open`; anyone reads the published ones (CONTEXT.md:
// Mission; docs/storage-schema.md `missions`). Every write refuses in the order
// Authority, `notFound`, then `competitionEnded`: authoring is allowed in
// `draft`, `registration` and `active`.

// The authored fields, checked by the domain's rules. The first issue is the
// Refusal; title and criterion are stored trimmed.
function checkedDraft(draft: MissionDraft): MissionDraft {
  const [issue] = missionIssues(draft);
  if (issue !== undefined) refuse(issue.code);
  return { ...draft, title: draft.title.trim(), description: draft.description.trim() };
}

async function requireAuthoring(ctx: MutationCtx, competitionId: Id<"competitions">) {
  const user = await require(ctx, "manageCompetition", { competitionId });
  const competition = await ctx.db.get("competitions", competitionId);
  if (competition === null) return refuse("notFound");
  if (competition.status === "ended") return refuse("competitionEnded");
  return user;
}

// The Mission a write acts on, once the caller may author in its Competition.
async function writableMission(ctx: MutationCtx, missionId: Id<"missions">) {
  await requireUser(ctx);
  const mission = await ctx.db.get("missions", missionId);
  if (mission === null) return refuse("notFound");
  const user = await requireAuthoring(ctx, mission.competitionId);
  return { user, mission };
}

const draftFields = {
  title: v.string(),
  description: v.string(),
  startsAt: v.number(),
  endsAt: v.number(),
  points: v.number(),
  // `null` is Unlimited.
  maxCompletionsPerTeam: v.union(v.number(), v.null()),
};

// A new Mission starts as a `draft`, unseen by Teams.
export const create = mutation({
  args: { competitionId: v.id("competitions"), ...draftFields },
  handler: async (ctx, { competitionId, ...fields }): Promise<Id<"missions">> => {
    const user = await requireAuthoring(ctx, competitionId);
    const draft = checkedDraft(fields);
    return ctx.db.insert("missions", {
      competitionId,
      ...draft,
      status: "draft",
      createdBy: user._id,
      updatedAt: Date.now(),
    });
  },
});

// Every field stays editable until the Competition ends, whatever the status.
// Fields left out keep their stored value, and the merged draft is checked
// whole. A points change never rescores: approved claims keep their Award, and
// a limit below a Team's approved count only blocks further approvals.
export const update = mutation({
  args: {
    missionId: v.id("missions"),
    title: v.optional(draftFields.title),
    description: v.optional(draftFields.description),
    startsAt: v.optional(draftFields.startsAt),
    endsAt: v.optional(draftFields.endsAt),
    points: v.optional(draftFields.points),
    maxCompletionsPerTeam: v.optional(draftFields.maxCompletionsPerTeam),
  },
  handler: async (ctx, { missionId, ...changes }): Promise<null> => {
    const { mission } = await writableMission(ctx, missionId);
    const draft = checkedDraft({
      title: changes.title ?? mission.title,
      description: changes.description ?? mission.description,
      startsAt: changes.startsAt ?? mission.startsAt,
      endsAt: changes.endsAt ?? mission.endsAt,
      points: changes.points ?? mission.points,
      maxCompletionsPerTeam:
        changes.maxCompletionsPerTeam === undefined ? mission.maxCompletionsPerTeam : changes.maxCompletionsPerTeam,
    });
    await ctx.db.patch("missions", missionId, { ...draft, updatedAt: Date.now() });
    return null;
  },
});

// Only a draft is deleted: once opened, a Mission keeps its claims and points.
export const remove = mutation({
  args: { missionId: v.id("missions") },
  handler: async (ctx, { missionId }): Promise<null> => {
    const { mission } = await writableMission(ctx, missionId);
    if (mission.status !== "draft") refuse("invalidTransition");
    await ctx.db.delete("missions", missionId);
    return null;
  },
});

type MissionStatus = Doc<"missions">["status"];

const stepArgs = {
  missionId: v.id("missions"),
  // The status the caller saw, so a stale screen cannot step it twice.
  from: v.union(v.literal("draft"), v.literal("open"), v.literal("closed")),
};

// One status step: `from` must be the stored status and the step's own source.
async function step(
  ctx: MutationCtx,
  { missionId, from }: { missionId: Id<"missions">; from: MissionStatus },
  source: MissionStatus,
  to: MissionStatus,
) {
  const { user, mission } = await writableMission(ctx, missionId);
  if (mission.status !== from || from !== source) refuse("invalidTransition");
  await ctx.db.patch("missions", missionId, { status: to, updatedAt: Date.now() });
  return { user, mission };
}

// `draft → open`: the Mission is published, and every live TeamMember of the
// Competition hears of it. The only step that notifies.
export const open = mutation({
  args: stepArgs,
  handler: async (ctx, args): Promise<null> => {
    const { user, mission } = await step(ctx, args, "draft", "open");
    const rosters = await liveTeamsWithRosters(ctx.db, mission.competitionId);
    await notify(ctx, {
      competitionId: mission.competitionId,
      actorId: user._id,
      recipients: rosters.flatMap(({ members }) => members.map((member) => member.userId)),
      event: { kind: "missionOpened", missionId: mission._id },
    });
    return null;
  },
});

// `open → closed`: no new Team claims. Pending claims stay reviewable.
export const close = mutation({
  args: stepArgs,
  handler: async (ctx, args): Promise<null> => {
    await step(ctx, args, "open", "closed");
    return null;
  },
});

// `closed → open`, silently: undoing an early close notifies nobody again.
export const reopen = mutation({
  args: stepArgs,
  handler: async (ctx, args): Promise<null> => {
    await step(ctx, args, "closed", "open");
    return null;
  },
});

// ── Reads ─────────────────────────────────────────────────────────────────────

// The public read order: open Missions ending soonest first, then closed ones
// ending latest first, then drafts newest first.
const STATUS_RANK: Record<MissionStatus, number> = { open: 0, closed: 1, draft: 2 };

function missionOrder(a: Doc<"missions">, b: Doc<"missions">): number {
  const byRank = STATUS_RANK[a.status] - STATUS_RANK[b.status];
  if (byRank !== 0) return byRank;
  switch (a.status) {
    case "open":
      return a.endsAt - b.endsAt;
    case "closed":
      return b.endsAt - a.endsAt;
    case "draft":
      return b._creationTime - a._creationTime;
  }
}

function missionsOf(db: DatabaseReader, competitionId: Id<"competitions">) {
  return db
    .query("missions")
    .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
    .collect();
}

function claimsWithStatus(db: DatabaseReader, missionId: Id<"missions">, status: Doc<"missionClaims">["status"]) {
  return db
    .query("missionClaims")
    .withIndex("by_mission_and_status", (q) => q.eq("missionId", missionId).eq("status", status))
    .collect();
}

// The Teams with at least one approved claim on the Mission.
async function teamsCompleted(db: DatabaseReader, missionId: Id<"missions">): Promise<number> {
  return new Set((await claimsWithStatus(db, missionId, "approved")).map((claim) => claim.teamId)).size;
}

function teamClaims(db: DatabaseReader, mission: Doc<"missions">, teamId: Id<"teams">) {
  return db
    .query("missionClaims")
    .withIndex("by_mission_and_team", (q) => q.eq("missionId", mission._id).eq("teamId", teamId))
    .collect();
}

function claimStateOf(mission: Doc<"missions">, claims: Doc<"missionClaims">[]): TeamClaimState {
  return teamClaimState({
    limit: mission.maxCompletionsPerTeam,
    approvedCount: claims.filter((claim) => claim.status === "approved").length,
    pending: claims.some((claim) => claim.status === "pending"),
  });
}

// The caller's grants in the Competition, and their Team when it is live. A
// Competition the caller may not see as a draft is `notFound`.
async function visibleCompetition(ctx: QueryCtx, competitionId: Id<"competitions">) {
  const competition = await ctx.db.get("competitions", competitionId);
  if (competition === null) return refuse("notFound");
  const grants = await grantsFor(ctx, await viewerId(ctx), competitionId);
  if (competition.status === "draft" && !can(grants, "viewDraft")) return refuse("notFound");

  const member = grants.teamMember;
  const team = member === undefined ? null : await ctx.db.get("teams", member.teamId);
  const liveTeamId = team !== null && team.deletedAt === undefined ? team._id : undefined;
  return { competition, grants, liveTeamId };
}

// The Competition's published Missions, for anyone, signed out included. A
// viewer on a live Team also gets that Team's claim state on each row.
export const list = query({
  args: { competitionId: v.id("competitions") },
  handler: async (ctx, { competitionId }) => {
    const { liveTeamId } = await visibleCompetition(ctx, competitionId);
    const missions = (await missionsOf(ctx.db, competitionId))
      .filter((mission) => mission.status !== "draft")
      .sort(missionOrder);
    return Promise.all(
      missions.map(async (mission) => ({
        missionId: mission._id,
        title: mission.title,
        points: mission.points,
        startsAt: mission.startsAt,
        endsAt: mission.endsAt,
        status: mission.status,
        teamsCompleted: await teamsCompleted(ctx.db, mission._id),
        ...(liveTeamId !== undefined && {
          claimState: claimStateOf(mission, await teamClaims(ctx.db, mission, liveTeamId)),
        }),
      })),
    );
  },
});

// Why a viewer may not claim the Mission now: the Refusal `missionClaims.create`
// would give, checked in its order. Absent when they may.
type ClaimBlock =
  | "notOnTeam"
  | "competitionEnded"
  | "competitionNotActive"
  | "invalidTransition"
  | "claimPending"
  | "completionLimitReached";

function claimBlock(
  competition: Doc<"competitions">,
  mission: Doc<"missions">,
  claimState: TeamClaimState | undefined,
): ClaimBlock | undefined {
  if (claimState === undefined) return "notOnTeam";
  if (competition.status === "ended") return "competitionEnded";
  if (competition.status !== "active") return "competitionNotActive";
  if (mission.status !== "open") return "invalidTransition";
  if (claimState.kind === "pending") return "claimPending";
  if (claimState.kind === "completed") return "completionLimitReached";
  return undefined;
}

// One Mission's detail. A draft is `notFound` unless the viewer manages the
// Competition. A viewer on a live Team also gets that Team's claims, oldest
// first, and claim state; `canClaim` and `canRecord` say what they may do.
export const get = query({
  args: { missionId: v.id("missions") },
  handler: async (ctx, { missionId }) => {
    const mission = await ctx.db.get("missions", missionId);
    if (mission === null) return refuse("notFound");
    const { competition, grants, liveTeamId } = await visibleCompetition(ctx, mission.competitionId);
    if (mission.status === "draft" && !can(grants, "manageCompetition")) return refuse("notFound");

    const claims = liveTeamId === undefined ? [] : await teamClaims(ctx.db, mission, liveTeamId);
    const claimState = liveTeamId === undefined ? undefined : claimStateOf(mission, claims);
    const blockedBy = claimBlock(competition, mission, claimState);
    // `review` is per Team; a Competition role (or Admin) may review some Team.
    const reviewer = grants.systemRoles.includes("admin") || grants.competitionRole !== undefined;

    return {
      missionId: mission._id,
      competitionId: mission.competitionId,
      timezone: competition.config.timezone,
      title: mission.title,
      description: mission.description,
      startsAt: mission.startsAt,
      endsAt: mission.endsAt,
      points: mission.points,
      maxCompletionsPerTeam: mission.maxCompletionsPerTeam,
      status: mission.status,
      teamsCompleted: await teamsCompleted(ctx.db, mission._id),
      ...(liveTeamId !== undefined && {
        team: {
          teamId: liveTeamId,
          claimState: claimState!,
          claims: claims.map((claim) => ({
            claimId: claim._id,
            status: claim.status,
            initiator: claim.initiator,
            createdAt: claim._creationTime,
          })),
        },
      }),
      canClaim: blockedBy === undefined,
      ...(blockedBy !== undefined && { claimBlockedBy: blockedBy }),
      canRecord: reviewer && mission.status !== "draft" && competition.status === "active",
    };
  },
});

// Every Mission of the Competition for its managers, drafts included, grouped
// by status in the public order, each with its count of claims awaiting review.
// Readable after the Competition ends, when the page is read-only.
export const listForManage = query({
  args: { competitionId: v.id("competitions") },
  handler: async (ctx, { competitionId }) => {
    await require(ctx, "manageCompetition", { competitionId });
    const missions = (await missionsOf(ctx.db, competitionId)).sort(missionOrder);
    const rows = await Promise.all(
      missions.map(async (mission) => ({
        missionId: mission._id,
        title: mission.title,
        description: mission.description,
        startsAt: mission.startsAt,
        endsAt: mission.endsAt,
        points: mission.points,
        maxCompletionsPerTeam: mission.maxCompletionsPerTeam,
        status: mission.status,
        pendingClaims: (await claimsWithStatus(ctx.db, mission._id, "pending")).length,
      })),
    );
    return {
      draft: rows.filter((row) => row.status === "draft"),
      open: rows.filter((row) => row.status === "open"),
      closed: rows.filter((row) => row.status === "closed"),
    };
  },
});
