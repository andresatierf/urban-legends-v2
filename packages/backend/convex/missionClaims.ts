import { can, CLAIM_EVIDENCE_MAX, claimBlock, ENTRY_DESCRIPTION_MAX } from "@urban-legends/domain";
import { v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { DatabaseReader, MutationCtx, QueryCtx } from "./_generated/server";
import { callerGrants, type LoadedGrants } from "./authority";
import {
  ENTRY_LIST_MAX,
  reviewFields,
  reviewQueueViewer,
  teamEntriesNewestFirst,
  tierLabel,
} from "./entries";
import { consumeUploads } from "./evidence";
import { type MaybeEvent, mutation, oneOfMany, query } from "./functions";
import { awardMissionClaim, reverseSource, validatedReason } from "./ledger";
import { notify } from "./notifications";
import { clampLimit, takePage } from "./paging";
import { refuse } from "./refusals";
import { liveRoster } from "./teams";
import { requireUser } from "./users";

// MissionClaims: a Team claims an open Mission, and the claim's creator or
// Captain edits or withdraws it while it is pending (CONTEXT.md: MissionClaim;
// docs/storage-schema.md `missionClaims`). Under `review.missionClaims: auto` a
// Team claim is approved as it is made.

export { CLAIM_EVIDENCE_MAX };

// The Entry statuses a claim may link: the Team's live effort.
const LINKABLE_STATUSES = ["incomplete", "pending", "approved"] as const;

function isLinkable(entry: Doc<"entries">): boolean {
  return (LINKABLE_STATUSES as readonly string[]).includes(entry.status);
}

// The Competition-status refusals every claim write shares.
function requireActive(competition: Doc<"competitions">) {
  if (competition.status === "ended") refuse("competitionEnded");
  if (competition.status !== "active") refuse("competitionNotActive");
}

// A Team that is not soft-deleted, or `null`.
async function liveTeam(db: DatabaseReader, teamId: Id<"teams">): Promise<Doc<"teams"> | null> {
  const team = await db.get("teams", teamId);
  return team === null || team.deletedAt !== undefined ? null : team;
}

/** A Team's claims on a Mission, any status. */
export function claimsOfTeam(db: DatabaseReader, missionId: Id<"missions">, teamId: Id<"teams">) {
  return db
    .query("missionClaims")
    .withIndex("by_mission_and_team", (q) => q.eq("missionId", missionId).eq("teamId", teamId))
    .collect();
}

/** What the domain's claim rules read of a Team's `claims` on `mission`. */
export function teamStanding(mission: Doc<"missions">, claims: readonly Doc<"missionClaims">[]) {
  return {
    limit: mission.maxCompletionsPerTeam,
    approvedCount: claims.filter((claim) => claim.status === "approved").length,
    pending: claims.some((claim) => claim.status === "pending"),
  };
}

// Refuses `completionLimitReached` when the Team's approved claims on the
// Mission, `excluding` one, already reach its limit.
async function checkLimit(
  db: DatabaseReader,
  mission: Doc<"missions">,
  teamId: Id<"teams">,
  excluding?: Id<"missionClaims">,
) {
  const claims = (await claimsOfTeam(db, mission._id, teamId)).filter(
    (claim) => claim._id !== excluding,
  );
  const { limit, approvedCount } = teamStanding(mission, claims);
  if (limit !== null && approvedCount >= limit) refuse("completionLimitReached");
}

// The trimmed note, absent when blank.
function checkedNote(raw: string | undefined): string | undefined {
  const note = raw?.trim();
  if (note === undefined || note === "") return undefined;
  if (note.length > ENTRY_DESCRIPTION_MAX) refuse("invalidDescription");
  return note;
}

// The linked Entries with repeats dropped, each one of the Team's linkable
// Entries.
async function checkedLinks(
  db: DatabaseReader,
  teamId: Id<"teams">,
  entryIds: readonly Id<"entries">[],
): Promise<Id<"entries">[]> {
  const unique = [...new Set(entryIds)];
  for (const entryId of unique) {
    const entry = await db.get("entries", entryId);
    if (entry === null || entry.teamId !== teamId || !isLinkable(entry))
      refuse("invalidLinkedEntry");
  }
  return unique;
}

function checkEvidenceCount(count: number) {
  if (count > CLAIM_EVIDENCE_MAX)
    refuse({ code: "invalidEvidenceCount", min: 0, max: CLAIM_EVIDENCE_MAX });
}

function evidenceOf(db: DatabaseReader, claimId: Id<"missionClaims">) {
  return db
    .query("evidence")
    .withIndex("by_mission_claim", (q) => q.eq("owner.missionClaimId", claimId))
    .collect();
}

async function insertEvidence(
  ctx: MutationCtx,
  claim: Doc<"missionClaims">,
  userId: Id<"users">,
  storageIds: readonly Id<"_storage">[],
) {
  for (const storageId of await consumeUploads(ctx, userId, storageIds)) {
    await ctx.db.insert("evidence", {
      owner: { kind: "missionClaim", missionClaimId: claim._id },
      competitionId: claim.competitionId,
      kind: "image",
      storageId,
      createdBy: userId,
      updatedAt: Date.now(),
    });
  }
}

async function deleteEvidence(ctx: MutationCtx, evidence: readonly Doc<"evidence">[]) {
  for (const row of evidence) {
    await ctx.db.delete("evidence", row._id);
    await ctx.storage.delete(row.storageId);
  }
}

// A claim's own ids, for a product event. A User's deletion can reach claims of
// several Competitions in one call, so each event names its own.
function claimRef(claim: Doc<"missionClaims">) {
  return { mission_claim_id: claim._id, competition_id: claim.competitionId };
}

// ── Approval ─────────────────────────────────────────────────────────────────

/**
 * Approves a MissionClaim, the manual, auto and Reviewer-recorded path alike:
 * re-checks the Team's completion limit with this claim left out, awards the
 * Mission's current points as one Team-level row, and tells the Team's live
 * roster. Under auto review `reviewedBy` and the notification's actor are
 * absent, and `createdBy` is the claimant.
 */
export async function approveMissionClaim(
  ctx: MutationCtx & MaybeEvent,
  claim: Doc<"missionClaims">,
  { reviewedBy, createdBy }: { reviewedBy?: Id<"users">; createdBy: Id<"users"> },
): Promise<void> {
  const mission = (await ctx.db.get("missions", claim.missionId))!;
  await checkLimit(ctx.db, mission, claim.teamId, claim._id);
  await awardMissionClaim(ctx, { claim, points: mission.points, createdBy });

  const now = Date.now();
  await ctx.db.patch("missionClaims", claim._id, {
    status: "approved",
    reviewedAt: now,
    updatedAt: now,
    ...(reviewedBy !== undefined && { reviewedBy }),
  });
  // A recorded claim is inserted `approved`: being recorded was its transition.
  if (claim.status !== "approved") {
    const from = claim.status === "rejected" ? "rejected" : "pending";
    const review = reviewFields(from, claim, claim._creationTime, reviewedBy);
    ctx.event?.queue("mission_claim_approved", { ...claimRef(claim), ...review });
    ctx.event?.set({ ...review, to: "approved" });
  }

  await notify(ctx, {
    competitionId: claim.competitionId,
    ...(reviewedBy !== undefined && { actorId: reviewedBy }),
    recipients: (await liveRoster(ctx.db, claim.teamId)).map((member) => member.userId),
    event: {
      kind: "missionClaimApproved",
      missionClaimId: claim._id,
      missionId: claim.missionId,
      teamId: claim.teamId,
      amount: mission.points,
    },
  });
}

// ── Writes ───────────────────────────────────────────────────────────────────

const claimFields = {
  note: v.optional(v.string()),
  linkedEntryIds: v.array(v.id("entries")),
  storageIds: v.array(v.id("_storage")),
};

// The signed-in caller and the Mission they claim on.
async function requireMission(ctx: MutationCtx, missionId: Id<"missions">) {
  const user = await requireUser(ctx);
  const mission = await ctx.db.get("missions", missionId);
  if (mission === null) return refuse("notFound");
  return { user, mission };
}

// Inserts a claim with its Evidence: `pending` as a Team makes it, or `approved`
// as a Reviewer records it.
async function insertClaim(
  ctx: MutationCtx & MaybeEvent,
  mission: Doc<"missions">,
  fields: Pick<Doc<"missionClaims">, "teamId" | "initiator" | "linkedEntryIds" | "createdBy"> & {
    note: string | undefined;
  },
  storageIds: readonly Id<"_storage">[],
): Promise<Doc<"missionClaims">> {
  const { note, ...rest } = fields;
  const recorded = fields.initiator === "reviewer";
  const status = recorded ? "approved" : "pending";
  const claimId = await ctx.db.insert("missionClaims", {
    missionId: mission._id,
    competitionId: mission.competitionId,
    status,
    ...rest,
    ...(note !== undefined && { note }),
    updatedAt: Date.now(),
  });
  const claim = (await ctx.db.get("missionClaims", claimId))!;
  await insertEvidence(ctx, claim, fields.createdBy, storageIds);

  const opened = {
    mission_claim_id: claimId,
    mission_id: mission._id,
    linked_entry_count: fields.linkedEntryIds.length,
    evidence_count: storageIds.length,
  };
  ctx.event?.queue(recorded ? "mission_claim_recorded" : "mission_claim_created", opened);
  ctx.event?.set({ ...opened, team_id: fields.teamId, to: status });
  return claim;
}

/**
 * Claims an open Mission for the caller's Team. Refuses first with the
 * domain's `claimBlock`, which `missions.get` reports as `claimBlockedBy`; then
 * the links, the note and the Evidence. Under auto review the claim is
 * approved in the same mutation.
 */
export const create = mutation({
  args: { missionId: v.id("missions"), ...claimFields },
  handler: async (ctx, args): Promise<Id<"missionClaims">> => {
    const { user, mission } = await requireMission(ctx, args.missionId);
    const { teamMember } = await callerGrants(ctx, user._id, mission.competitionId);
    const team = teamMember === undefined ? null : await liveTeam(ctx.db, teamMember.teamId);
    const competition = (await ctx.db.get("competitions", mission.competitionId))!;
    const block = claimBlock({
      competitionStatus: competition.status,
      missionStatus: mission.status,
      team:
        team === null
          ? undefined
          : teamStanding(mission, await claimsOfTeam(ctx.db, mission._id, team._id)),
    });
    if (block !== undefined || team === null) return refuse(block ?? "notOnTeam");

    const linkedEntryIds = await checkedLinks(ctx.db, team._id, args.linkedEntryIds);
    const note = checkedNote(args.note);
    checkEvidenceCount(args.storageIds.length);

    const claim = await insertClaim(
      ctx,
      mission,
      { teamId: team._id, initiator: "team", note, linkedEntryIds, createdBy: user._id },
      args.storageIds,
    );

    if (competition.config.review.missionClaims === "auto") {
      await approveMissionClaim(ctx, claim, { createdBy: user._id });
    }
    return claim._id;
  },
});

// ── Visibility ───────────────────────────────────────────────────────────────

// A claim the caller may read, with what decides it: the Team's live members
// and anyone with `review` on the Team see every status, any signed-in User an
// `approved` one. Anyone else is `notFound`.
async function readableClaim(
  ctx: QueryCtx & MaybeEvent,
  claimId: Id<"missionClaims">,
  userId: Id<"users">,
) {
  const claim = await ctx.db.get("missionClaims", claimId);
  if (claim === null) return refuse("notFound");
  ctx.event?.set({
    mission_claim_id: claimId,
    mission_id: claim.missionId,
    team_id: claim.teamId,
  });
  const grants = await callerGrants(ctx, userId, claim.competitionId);
  const onTeam = grants.teamMember?.teamId === claim.teamId;
  if (!onTeam && !can(grants, "review", { teamId: claim.teamId }) && claim.status !== "approved") {
    return refuse("notFound");
  }
  const competition = (await ctx.db.get("competitions", claim.competitionId))!;
  return { claim, competition, grants, onTeam };
}

// Who may edit or withdraw a claim: its creator, or anyone with `captainTeam`
// on its Team (the Captain, or an Admin).
function managesClaim(
  user: Doc<"users">,
  claim: Doc<"missionClaims">,
  grants: LoadedGrants,
): boolean {
  return claim.createdBy === user._id || can(grants, "captainTeam", { teamId: claim.teamId });
}

/**
 * A pending claim the caller may edit or withdraw, in the refusal order both
 * share: `notFound` for one they cannot see, `forbidden` unless they manage it,
 * `notFound` for a soft-deleted Team, the Competition-status refusals, then
 * `invalidTransition` for a claim that is not pending.
 */
async function writableClaim(ctx: MutationCtx, claimId: Id<"missionClaims">) {
  const user = await requireUser(ctx);
  const { claim, competition, grants } = await readableClaim(ctx, claimId, user._id);
  if (!managesClaim(user, claim, grants)) return refuse("forbidden");
  if ((await liveTeam(ctx.db, claim.teamId)) === null) return refuse("notFound");
  requireActive(competition);
  if (claim.status !== "pending") return refuse("invalidTransition");
  return { user, claim };
}

/**
 * Changes a pending claim's note, links or Evidence. Fields left out keep their
 * value, and a blank note clears it. `storageIds`, when given, is the new
 * Evidence set: ids already on the claim stay, new ones must be the caller's
 * registered uploads, and the rest are deleted with their objects.
 */
export const update = mutation({
  args: {
    claimId: v.id("missionClaims"),
    note: v.optional(v.string()),
    linkedEntryIds: v.optional(v.array(v.id("entries"))),
    storageIds: v.optional(v.array(v.id("_storage"))),
  },
  handler: async (ctx, args): Promise<null> => {
    const { user, claim } = await writableClaim(ctx, args.claimId);
    const linkedEntryIds =
      args.linkedEntryIds === undefined
        ? claim.linkedEntryIds
        : await checkedLinks(ctx.db, claim.teamId, args.linkedEntryIds);
    const note = args.note === undefined ? claim.note : checkedNote(args.note);

    if (args.storageIds !== undefined) {
      const wanted = [...new Set(args.storageIds)];
      checkEvidenceCount(wanted.length);
      const current = await evidenceOf(ctx.db, claim._id);
      const held = new Set(current.map((row) => row.storageId));
      await insertEvidence(
        ctx,
        claim,
        user._id,
        wanted.filter((storageId) => !held.has(storageId)),
      );
      await deleteEvidence(
        ctx,
        current.filter((row) => !wanted.includes(row.storageId)),
      );
    }

    await ctx.db.patch("missionClaims", claim._id, { note, linkedEntryIds, updatedAt: Date.now() });
    return null;
  },
});

async function withdrawClaim(ctx: MutationCtx & MaybeEvent, claim: Doc<"missionClaims">) {
  await deleteEvidence(ctx, await evidenceOf(ctx.db, claim._id));
  await ctx.db.patch("missionClaims", claim._id, { status: "withdrawn", updatedAt: Date.now() });
  ctx.event?.queue("mission_claim_withdrawn", claimRef(claim));
  ctx.event?.set({ from: claim.status, to: "withdrawn" });
}

/** Withdraws a pending claim, deleting its Evidence and objects. Silent. */
export const withdraw = mutation({
  args: { claimId: v.id("missionClaims") },
  handler: async (ctx, { claimId }): Promise<null> => {
    const { claim } = await writableClaim(ctx, claimId);
    await withdrawClaim(ctx, claim);
    return null;
  },
});

// ── Review ───────────────────────────────────────────────────────────────────

/**
 * The claim a review mutation acts on, after the shared refusals: `notFound`
 * for one the caller cannot see, `forbidden` without `review` on its Team (so a
 * Reviewer's own Team, unless they are an Admin), `notFound` for a soft-deleted
 * Team, the Competition-status refusals, then `invalidTransition` when `from`
 * is not the stored status.
 */
async function reviewableClaim(
  ctx: MutationCtx,
  claimId: Id<"missionClaims">,
  from: Doc<"missionClaims">["status"],
) {
  const user = await requireUser(ctx);
  const { claim, competition, grants } = await readableClaim(ctx, claimId, user._id);
  if (!can(grants, "review", { teamId: claim.teamId })) return refuse("forbidden");
  if ((await liveTeam(ctx.db, claim.teamId)) === null) return refuse("notFound");
  requireActive(competition);
  if (claim.status !== from) return refuse("invalidTransition");
  return { user, claim };
}

/**
 * Approves a `pending` claim, or re-approves a `rejected` one, at the Mission's
 * current points, with the Team's completion limit re-checked. Re-approval
 * clears the rejection reason.
 */
export const approve = mutation({
  args: {
    claimId: v.id("missionClaims"),
    from: v.union(v.literal("pending"), v.literal("rejected")),
  },
  handler: async (ctx, { claimId, from }): Promise<null> => {
    const { user, claim } = await reviewableClaim(ctx, claimId, from);
    if (from === "rejected")
      await ctx.db.patch("missionClaims", claimId, { rejectionReason: undefined });
    await approveMissionClaim(ctx, claim, { reviewedBy: user._id, createdBy: user._id });
    return null;
  },
});

/**
 * Rejects a `pending` claim, or an `approved` one, whose Award is reversed with
 * the same reason. The Team's live roster hears why, and whether points were
 * taken back.
 */
export const reject = mutation({
  args: {
    claimId: v.id("missionClaims"),
    from: v.union(v.literal("pending"), v.literal("approved")),
    reason: v.string(),
  },
  handler: async (ctx, { claimId, from, reason: rawReason }): Promise<null> => {
    const { user, claim } = await reviewableClaim(ctx, claimId, from);
    const reason = validatedReason(rawReason);

    const reversals = await reverseSource(
      ctx,
      { kind: "missionClaim", missionClaimId: claimId },
      { reason, createdBy: user._id },
    );
    const now = Date.now();
    await ctx.db.patch("missionClaims", claimId, {
      status: "rejected",
      rejectionReason: reason,
      reviewedAt: now,
      reviewedBy: user._id,
      updatedAt: now,
    });
    const review = reviewFields(from, claim, claim._creationTime, user._id);
    ctx.event.queue("mission_claim_rejected", { ...claimRef(claim), ...review });
    ctx.event.set({ ...review, to: "rejected" });

    await notify(ctx, {
      competitionId: claim.competitionId,
      actorId: user._id,
      recipients: (await liveRoster(ctx.db, claim.teamId)).map((member) => member.userId),
      event: {
        kind: "missionClaimRejected",
        missionClaimId: claimId,
        missionId: claim.missionId,
        teamId: claim.teamId,
        reason,
        reversed: reversals.length > 0,
      },
    });
    return null;
  },
});

/**
 * A Reviewer records a completion they saw for a Team: an `approved` claim with
 * `initiator: reviewer`, approved through the shared helper. Refuses in order:
 * `notFound` for a missing Mission, `forbidden` without `review` on the Team,
 * `notFound` for a Team that is not the Competition's live Team, the
 * Competition-status refusals, `invalidTransition` for a draft Mission, then
 * the note (required, on the Ledger's reason rule), the limit and the links.
 */
export const record = mutation({
  args: {
    missionId: v.id("missions"),
    teamId: v.id("teams"),
    note: v.string(),
    linkedEntryIds: v.array(v.id("entries")),
  },
  handler: async (ctx, args): Promise<Id<"missionClaims">> => {
    const { user, mission } = await requireMission(ctx, args.missionId);
    const grants = await callerGrants(ctx, user._id, mission.competitionId);
    if (!can(grants, "review", { teamId: args.teamId })) return refuse("forbidden");
    const team = await liveTeam(ctx.db, args.teamId);
    if (team === null || team.competitionId !== mission.competitionId) return refuse("notFound");
    requireActive((await ctx.db.get("competitions", mission.competitionId))!);
    if (mission.status === "draft") refuse("invalidTransition");
    const note = validatedReason(args.note);
    await checkLimit(ctx.db, mission, team._id);
    const linkedEntryIds = await checkedLinks(ctx.db, team._id, args.linkedEntryIds);

    const claim = await insertClaim(
      ctx,
      mission,
      { teamId: team._id, initiator: "reviewer", note, linkedEntryIds, createdBy: user._id },
      [],
    );
    await approveMissionClaim(ctx, claim, { reviewedBy: user._id, createdBy: user._id });
    return claim._id;
  },
});

// ── Reads ────────────────────────────────────────────────────────────────────

/**
 * One claim with what the viewer may do with it, on the rules its writes
 * refuse by. Linked Entries carry their current status, deleted ones included.
 * Evidence, each with the storage id `update` keeps it by, comes only with
 * `viewEvidence` on the Team; a viewer with
 * `review` on it also gets the points approval would award now.
 */
export const get = query({
  args: { claimId: v.id("missionClaims") },
  handler: async (ctx, { claimId }) => {
    const user = await requireUser(ctx);
    const { claim, competition, grants } = await readableClaim(ctx, claimId, user._id);
    const mission = (await ctx.db.get("missions", claim.missionId))!;
    const team = (await ctx.db.get("teams", claim.teamId))!;
    const target = { teamId: claim.teamId };
    const viewEvidence = can(grants, "viewEvidence", target);
    const review = can(grants, "review", target);
    const active = competition.status === "active";
    const editable = active && claim.status === "pending" && managesClaim(user, claim, grants);

    return {
      claimId: claim._id,
      missionId: claim.missionId,
      missionTitle: mission.title,
      teamId: claim.teamId,
      teamName: team.name,
      competitionId: claim.competitionId,
      timezone: competition.config.timezone,
      initiator: claim.initiator,
      status: claim.status,
      ...claimNotes(claim),
      createdBy: claim.createdBy,
      createdAt: claim._creationTime,
      linkedEntries: await linkedEntriesView(ctx.db, competition, claim.linkedEntryIds),
      ...(viewEvidence && {
        evidence: (await evidenceOf(ctx.db, claim._id)).map((row) => ({
          evidenceId: row._id,
          storageId: row.storageId,
        })),
      }),
      canEdit: editable,
      canWithdraw: editable,
      canReview: review && active && claim.status !== "withdrawn",
      ...(review && { points: mission.points }),
    };
  },
});

// The claim's optional note, rejection reason and review time, each only when set.
function claimNotes(claim: Doc<"missionClaims">) {
  return {
    ...(claim.note !== undefined && { note: claim.note }),
    ...(claim.rejectionReason !== undefined && { rejectionReason: claim.rejectionReason }),
    ...(claim.reviewedAt !== undefined && { reviewedAt: claim.reviewedAt }),
  };
}

// The linked Entries that still exist, in link order, with their current status.
async function linkedEntriesView(
  db: DatabaseReader,
  competition: Doc<"competitions">,
  entryIds: Id<"entries">[],
) {
  const linked = [];
  for (const entryId of entryIds) {
    const entry = await db.get("entries", entryId);
    if (entry === null) continue;
    linked.push({
      entryId,
      tierLabel: tierLabel(competition, entry.tier),
      occurredAt: entry.occurredAt,
      status: entry.status,
    });
  }
  return linked;
}

/**
 * The Competition's `pending` claims, oldest made first, for anyone with a
 * Competition role or Admin. The viewer's own Team is left out, since they
 * cannot review it, unless they are an Admin. One row past the limit is read to
 * learn whether more remain.
 */
export const reviewQueue = query({
  args: { competitionId: v.id("competitions"), limit: v.number() },
  handler: async (ctx, { competitionId, limit }) => {
    const { ownTeamId } = await reviewQueueViewer(ctx, competitionId);

    const { page, hasMore } = await takePage(
      ctx.db
        .query("missionClaims")
        .withIndex("by_competition_and_status", (q) =>
          q.eq("competitionId", competitionId).eq("status", "pending"),
        ),
      clampLimit(limit, ENTRY_LIST_MAX),
      (claim) => (claim.teamId === ownTeamId ? null : claim),
    );

    return {
      rows: await Promise.all(
        page.map(async (claim) => {
          const mission = (await ctx.db.get("missions", claim.missionId))!;
          return {
            claimId: claim._id,
            missionId: claim.missionId,
            missionTitle: mission.title,
            // What approving would award: the Mission's own points.
            points: mission.points,
            // Soft-deleting a Team withdraws its pending claims, so the Team is live.
            team: { teamId: claim.teamId, name: (await ctx.db.get("teams", claim.teamId))!.name },
            createdAt: claim._creationTime,
            linkedEntryCount: claim.linkedEntryIds.length,
            evidenceCount: (await evidenceOf(ctx.db, claim._id)).length,
          };
        }),
      ),
      hasMore,
    };
  },
});

// The Team whose Entries the caller may link: `named`, or their own, which
// they are on or hold `review` on.
async function linkingTeam(
  ctx: QueryCtx,
  competitionId: Id<"competitions">,
  named: Id<"teams"> | undefined,
) {
  const user = await requireUser(ctx);
  const grants = await callerGrants(ctx, user._id, competitionId);
  const competition = await ctx.db.get("competitions", competitionId);
  if (competition === null) return refuse("notFound");
  const teamId = named ?? grants.teamMember?.teamId;
  if (teamId === undefined) return refuse("forbidden");
  const team = await ctx.db.get("teams", teamId);
  if (team === null || team.competitionId !== competitionId) return refuse("notFound");
  if (!mayLinkFor(grants, teamId)) return refuse("forbidden");
  return { competition, teamId };
}

// A Team's own members link its Entries; a `review` holder records for it.
function mayLinkFor(grants: LoadedGrants, teamId: Id<"teams">) {
  return grants.teamMember?.teamId === teamId || can(grants, "review", { teamId });
}

/**
 * The Entries a claim may link, newest `occurredAt` first: the caller's own
 * Team's by default, or, for a `review` holder recording a completion, the
 * named Team's. One row past the limit is read to learn whether more remain.
 */
export const linkableEntries = query({
  args: {
    competitionId: v.id("competitions"),
    teamId: v.optional(v.id("teams")),
    limit: v.number(),
  },
  handler: async (ctx, { competitionId, teamId: named, limit }) => {
    const { competition, teamId } = await linkingTeam(ctx, competitionId, named);

    const { page, hasMore } = await takePage(
      teamEntriesNewestFirst(ctx.db, teamId),
      clampLimit(limit, ENTRY_LIST_MAX),
      (entry) => (isLinkable(entry) ? entry : null),
    );

    return {
      rows: page.map((entry) => ({
        entryId: entry._id,
        tierLabel: tierLabel(competition, entry.tier),
        occurredAt: entry.occurredAt,
        status: entry.status,
      })),
      hasMore,
    };
  },
});

/**
 * A Team is soft-deleted: each of its pending claims is withdrawn with its
 * Evidence and objects deleted. Silent. Reviewed claims stay as they are.
 */
export async function withdrawTeamClaims(
  ctx: MutationCtx & MaybeEvent,
  teamId: Id<"teams">,
): Promise<void> {
  const row = oneOfMany(ctx);
  const claims = await ctx.db
    .query("missionClaims")
    .withIndex("by_team", (q) => q.eq("teamId", teamId))
    .collect();
  for (const claim of claims) {
    if (claim.status !== "pending") continue;
    row.event?.add({ mission_claim_ids: claim._id });
    await withdrawClaim(row, claim);
  }
}
