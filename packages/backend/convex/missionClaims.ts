import { can, CLAIM_EVIDENCE_MAX, ENTRY_DESCRIPTION_MAX, findTier } from "@urban-legends/domain";
import { v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import { type DatabaseReader, mutation, type MutationCtx, query, type QueryCtx } from "./_generated/server";
import { type LoadedGrants, loadGrants } from "./authority";
import { ENTRY_LIST_MAX } from "./entries";
import { consumeUploads } from "./evidence";
import { awardMissionClaim } from "./ledger";
import { notify } from "./notifications";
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

function claimsOfTeam(db: DatabaseReader, missionId: Id<"missions">, teamId: Id<"teams">) {
  return db
    .query("missionClaims")
    .withIndex("by_mission_and_team", (q) => q.eq("missionId", missionId).eq("teamId", teamId))
    .collect();
}

// Refuses `completionLimitReached` when the Team's approved claims on the
// Mission, `excluding` one, already reach its limit.
async function checkLimit(
  db: DatabaseReader,
  mission: Doc<"missions">,
  teamId: Id<"teams">,
  excluding?: Id<"missionClaims">,
) {
  const limit = mission.maxCompletionsPerTeam;
  if (limit === null) return;
  const approved = (await claimsOfTeam(db, mission._id, teamId)).filter(
    (claim) => claim.status === "approved" && claim._id !== excluding,
  );
  if (approved.length >= limit) refuse("completionLimitReached");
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
    if (entry === null || entry.teamId !== teamId || !isLinkable(entry)) refuse("invalidLinkedEntry");
  }
  return unique;
}

function checkEvidenceCount(count: number) {
  if (count > CLAIM_EVIDENCE_MAX) refuse({ code: "invalidEvidenceCount", min: 0, max: CLAIM_EVIDENCE_MAX });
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

// ── Approval ─────────────────────────────────────────────────────────────────

/**
 * Approves a MissionClaim, the manual, auto and Reviewer-recorded path alike:
 * re-checks the Team's completion limit with this claim left out, awards the
 * Mission's current points as one Team-level row, and tells the Team's live
 * roster. Under auto review `reviewedBy` and the notification's actor are
 * absent, and `createdBy` is the claimant.
 */
export async function approveMissionClaim(
  ctx: MutationCtx,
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

/**
 * Claims an open Mission for the caller's Team. Refuses in the order
 * `missions.get` reports as `claimBlockedBy`: `notOnTeam`, `competitionEnded`,
 * `competitionNotActive`, `invalidTransition` for a Mission that is not open,
 * `claimPending`, `completionLimitReached`; then the links, the note and the
 * Evidence. Under auto review the claim is approved in the same mutation.
 */
export const create = mutation({
  args: { missionId: v.id("missions"), ...claimFields },
  handler: async (ctx, args): Promise<Id<"missionClaims">> => {
    const user = await requireUser(ctx);
    const mission = await ctx.db.get("missions", args.missionId);
    if (mission === null) return refuse("notFound");
    const { teamMember } = await loadGrants(ctx.db, user._id, mission.competitionId);
    const team = teamMember === undefined ? null : await ctx.db.get("teams", teamMember.teamId);
    if (team === null || team.deletedAt !== undefined) return refuse("notOnTeam");
    const competition = (await ctx.db.get("competitions", mission.competitionId))!;
    requireActive(competition);
    if (mission.status !== "open") refuse("invalidTransition");
    if ((await claimsOfTeam(ctx.db, mission._id, team._id)).some((claim) => claim.status === "pending")) {
      refuse("claimPending");
    }
    await checkLimit(ctx.db, mission, team._id);

    const linkedEntryIds = await checkedLinks(ctx.db, team._id, args.linkedEntryIds);
    const note = checkedNote(args.note);
    checkEvidenceCount(args.storageIds.length);

    const claimId = await ctx.db.insert("missionClaims", {
      missionId: mission._id,
      teamId: team._id,
      competitionId: mission.competitionId,
      initiator: "team",
      status: "pending",
      ...(note !== undefined && { note }),
      linkedEntryIds,
      createdBy: user._id,
      updatedAt: Date.now(),
    });
    const claim = (await ctx.db.get("missionClaims", claimId))!;
    await insertEvidence(ctx, claim, user._id, args.storageIds);

    if (competition.config.review.missionClaims === "auto") {
      await approveMissionClaim(ctx, claim, { createdBy: user._id });
    }
    return claimId;
  },
});

// ── Visibility ───────────────────────────────────────────────────────────────

// A claim the caller may read, with what decides it: the Team's live members
// and anyone with `review` on the Team see every status, any signed-in User an
// `approved` one. Anyone else is `notFound`.
async function readableClaim(ctx: QueryCtx, claimId: Id<"missionClaims">, userId: Id<"users">) {
  const claim = await ctx.db.get("missionClaims", claimId);
  if (claim === null) return refuse("notFound");
  const grants = await loadGrants(ctx.db, userId, claim.competitionId);
  const onTeam = grants.teamMember?.teamId === claim.teamId;
  if (!onTeam && !can(grants, "review", { teamId: claim.teamId }) && claim.status !== "approved") {
    return refuse("notFound");
  }
  const competition = (await ctx.db.get("competitions", claim.competitionId))!;
  return { claim, competition, grants, onTeam };
}

// Who may edit or withdraw a claim: its creator, or anyone with `captainTeam`
// on its Team (the Captain, or an Admin).
function managesClaim(user: Doc<"users">, claim: Doc<"missionClaims">, grants: LoadedGrants): boolean {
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
  const team = await ctx.db.get("teams", claim.teamId);
  if (team === null || team.deletedAt !== undefined) return refuse("notFound");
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

async function withdrawClaim(ctx: MutationCtx, claim: Doc<"missionClaims">) {
  await deleteEvidence(ctx, await evidenceOf(ctx.db, claim._id));
  await ctx.db.patch("missionClaims", claim._id, { status: "withdrawn", updatedAt: Date.now() });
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

// ── Reads ────────────────────────────────────────────────────────────────────

/**
 * One claim with what the viewer may do with it, on the rules its writes
 * refuse by. Linked Entries carry their current status, deleted ones included.
 * Evidence ids come only with `viewEvidence` on the Team; a viewer with
 * `review` on it also gets the points approval would award now.
 */
export const get = query({
  args: { claimId: v.id("missionClaims") },
  handler: async (ctx, { claimId }) => {
    const user = await requireUser(ctx);
    const { claim, competition, grants } = await readableClaim(ctx, claimId, user._id);
    const mission = (await ctx.db.get("missions", claim.missionId))!;
    const target = { teamId: claim.teamId };
    const viewEvidence = can(grants, "viewEvidence", target);
    const review = can(grants, "review", target);
    const active = competition.status === "active";
    const editable = active && claim.status === "pending" && managesClaim(user, claim, grants);

    const linkedEntries = [];
    for (const entryId of claim.linkedEntryIds) {
      const entry = await ctx.db.get("entries", entryId);
      if (entry === null) continue;
      linkedEntries.push({
        entryId,
        tierLabel: tierLabel(competition, entry.tier),
        occurredAt: entry.occurredAt,
        status: entry.status,
      });
    }

    return {
      claimId: claim._id,
      missionId: claim.missionId,
      missionTitle: mission.title,
      teamId: claim.teamId,
      competitionId: claim.competitionId,
      timezone: competition.config.timezone,
      initiator: claim.initiator,
      status: claim.status,
      ...(claim.note !== undefined && { note: claim.note }),
      ...(claim.rejectionReason !== undefined && { rejectionReason: claim.rejectionReason }),
      ...(claim.reviewedAt !== undefined && { reviewedAt: claim.reviewedAt }),
      createdBy: claim.createdBy,
      createdAt: claim._creationTime,
      linkedEntries,
      ...(viewEvidence && { evidenceIds: (await evidenceOf(ctx.db, claim._id)).map((row) => row._id) }),
      canEdit: editable,
      canWithdraw: editable,
      canReview: review && active && claim.status !== "withdrawn",
      ...(review && { points: mission.points }),
    };
  },
});

function tierLabel(competition: Doc<"competitions">, tierKey: string): string {
  return findTier(competition.config, tierKey)?.label ?? tierKey;
}

/**
 * The Entries a claim may link, newest `occurredAt` first: the caller's own
 * Team's by default, or, for a `review` holder recording a completion, the
 * named Team's. One row past the limit is read to learn whether more remain.
 */
export const linkableEntries = query({
  args: { competitionId: v.id("competitions"), teamId: v.optional(v.id("teams")), limit: v.number() },
  handler: async (ctx, { competitionId, teamId: named, limit }) => {
    const user = await requireUser(ctx);
    const grants = await loadGrants(ctx.db, user._id, competitionId);
    const competition = await ctx.db.get("competitions", competitionId);
    if (competition === null) return refuse("notFound");
    const teamId = named ?? grants.teamMember?.teamId;
    if (teamId === undefined) return refuse("forbidden");
    const team = await ctx.db.get("teams", teamId);
    if (team === null || team.competitionId !== competitionId) return refuse("notFound");
    if (grants.teamMember?.teamId !== teamId && !can(grants, "review", { teamId })) return refuse("forbidden");

    const clamped = Math.min(Math.max(Math.floor(limit), 1), ENTRY_LIST_MAX);
    const picked: Doc<"entries">[] = [];
    for await (const entry of ctx.db
      .query("entries")
      .withIndex("by_team_and_occurredAt", (q) => q.eq("teamId", teamId))
      .order("desc")) {
      if (!isLinkable(entry)) continue;
      picked.push(entry);
      if (picked.length > clamped) break;
    }

    return {
      rows: picked.slice(0, clamped).map((entry) => ({
        entryId: entry._id,
        tierLabel: tierLabel(competition, entry.tier),
        occurredAt: entry.occurredAt,
        status: entry.status,
      })),
      hasMore: picked.length > clamped,
    };
  },
});

/**
 * A Team is soft-deleted: each of its pending claims is withdrawn with its
 * Evidence and objects deleted. Silent. Reviewed claims stay as they are.
 */
export async function withdrawTeamClaims(ctx: MutationCtx, teamId: Id<"teams">): Promise<void> {
  const claims = await ctx.db
    .query("missionClaims")
    .withIndex("by_team", (q) => q.eq("teamId", teamId))
    .collect();
  for (const claim of claims) {
    if (claim.status === "pending") await withdrawClaim(ctx, claim);
  }
}
