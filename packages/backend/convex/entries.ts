import {
  type CapEntry,
  can,
  capBreach,
  capWindow,
  ENTRY_DESCRIPTION_MAX,
  type EntryRosterMember,
  findTier,
  scoreEntry,
  tightestCap,
} from "@urban-legends/domain";
import { type Infer, v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { DatabaseReader, MutationCtx, QueryCtx } from "./_generated/server";
import { callerGrants, type LoadedGrants, loadGrants } from "./authority";
import { callerTeam, consumeUploads, purgePendingUploads } from "./evidence";
import {
  capFields,
  type MaybeEvent,
  mutation,
  type ObservedMutationCtx,
  oneOfMany,
  query,
} from "./functions";
import { awardEntry, ledgerRowView, reverseSource, validatedReason } from "./ledger";
import { notify } from "./notifications";
import { clampLimit, takePage } from "./paging";
import { refuse } from "./refusals";
import { liveRoster } from "./teams";
import { requireUser, userIdentity } from "./users";
import { visibleTeam } from "./visibleTeam";

// Entries: recording, Fulfilment, the Caps check and approval (CONTEXT.md:
// Entry, Participation, Evidence, Cap). `create` refuses in the order
// Authority, `notFound`, `competitionEnded`, then `competitionNotActive` for any
// other status but `active`. A write to an existing Entry first refuses
// `notFound` for an Entry the caller cannot read, so an unapproved Entry stays
// private to its Team and reviewers, then follows the same order
// (docs/storage-schema.md, `entries`).

type OpenStatus = "incomplete" | "pending";

function isOpen(entry: Doc<"entries">): entry is Doc<"entries"> & { status: OpenStatus } {
  return entry.status === "incomplete" || entry.status === "pending";
}

// The Competition-status refusals every Entry write shares, after Authority and
// `notFound`.
function requireActive(competition: Doc<"competitions">) {
  if (competition.status === "ended") refuse("competitionEnded");
  if (competition.status !== "active") refuse("competitionNotActive");
}

// An Entry's Participations in roster order, the creator first.
function participationsOf(db: DatabaseReader, entryId: Id<"entries">) {
  return db
    .query("participations")
    .withIndex("by_entry", (q) => q.eq("entryId", entryId))
    .collect();
}

function evidenceOf(db: DatabaseReader, participationId: Id<"participations">) {
  return db
    .query("evidence")
    .withIndex("by_participation", (q) => q.eq("owner.participationId", participationId))
    .collect();
}

function participationOf(db: DatabaseReader, entryId: Id<"entries">, userId: Id<"users">) {
  return db
    .query("participations")
    .withIndex("by_entry_and_user", (q) => q.eq("entryId", entryId).eq("userId", userId))
    .unique();
}

// Deletes a Participation's Evidence rows and their stored images.
async function deleteEvidenceOf(ctx: MutationCtx, participationId: Id<"participations">) {
  for (const evidence of await evidenceOf(ctx.db, participationId)) {
    await ctx.db.delete("evidence", evidence._id);
    await ctx.storage.delete(evidence.storageId);
  }
}

// `occurredAt` within the scoring window and not in the future.
function checkOccurredAt(competition: Doc<"competitions">, occurredAt: number) {
  if (
    occurredAt < competition.startsAt ||
    occurredAt > competition.endsAt ||
    occurredAt > Date.now()
  ) {
    refuse("occurredOutsideWindow");
  }
}

function checkTier(competition: Doc<"competitions">, tierKey: string) {
  if (findTier(competition.config, tierKey) === undefined) refuse("unknownTier");
}

// The trimmed description, absent when blank.
function checkedDescription(raw: string | undefined): string | undefined {
  const description = raw?.trim();
  if (description === undefined || description === "") return undefined;
  if (description.length > ENTRY_DESCRIPTION_MAX) refuse("invalidDescription");
  return description;
}

function checkEvidenceCount(competition: Doc<"competitions">, count: number) {
  const { min, max } = competition.config.entry.evidencePerParticipation;
  if (count < min || count > max) refuse({ code: "invalidEvidenceCount", min, max });
}

// A Tier's label in the Competition's config, or its key once the Tier is gone.
export function tierLabel(competition: Doc<"competitions">, tierKey: string): string {
  return findTier(competition.config, tierKey)?.label ?? tierKey;
}

// ── Caps ─────────────────────────────────────────────────────────────────────

// The Entry a Cap check judges: an existing one on an edit or re-approval
// (`entryId`, left out of the count), or one about to be written.
type CapCandidate = {
  entryId?: Id<"entries">;
  teamId: Id<"teams">;
  roster: Id<"users">[];
  occurredAt: number;
  tierKey: string;
};

/**
 * Refuses `capReached` when `candidate` would break one of the Competition's
 * Caps. Counts the `incomplete`, `pending` and `approved` Entries of the
 * candidate's Team and of each roster member (on any Team) in the widest
 * window a Cap reads. An approved Entry is group by its Basis; any other by
 * `scoreEntry` over its declared roster against its Team's live size now.
 */
export async function checkCaps(
  ctx: ObservedMutationCtx,
  competition: Doc<"competitions">,
  candidate: CapCandidate,
): Promise<void> {
  const { caps, timezone } = competition.config;
  if (caps.length === 0) return;

  const liveSize = liveSizeCache(ctx.db);
  const groupQualified = async (tierKey: string, roster: Id<"users">[], teamId: Id<"teams">) =>
    scoreEntry(competition.config, {
      tierKey,
      fulfilledCount: roster.length,
      teamSize: await liveSize(teamId),
    }).groupQualified;

  // The week window always contains the day window.
  const windows = caps.map((cap) => capWindow(cap.window, candidate.occurredAt, timezone));
  const range = {
    start: Math.min(...windows.map((w) => w.start)),
    end: Math.max(...windows.map((w) => w.end)),
  };
  const entries = await entriesInWindow(ctx.db, competition, candidate, range);

  const counted: CapEntry[] = [];
  for (const entry of entries.values()) {
    const roster = (await participationsOf(ctx.db, entry._id)).map((p) => p.userId);
    counted.push({
      teamId: entry.teamId,
      roster,
      occurredAt: entry.occurredAt,
      groupQualified:
        (await approvedGroupQualified(ctx.db, entry)) ??
        (await groupQualified(entry.tier, roster, entry.teamId)),
    });
  }

  refuseOnBreach(ctx, {
    caps,
    timeZone: timezone,
    candidate: {
      teamId: candidate.teamId,
      roster: candidate.roster,
      occurredAt: candidate.occurredAt,
      groupQualified: await groupQualified(candidate.tierKey, candidate.roster, candidate.teamId),
    },
    counted,
  });
}

// The wide event gets the Cap broken, or the one that came closest, with the
// Entries it already counted.
function refuseOnBreach({ event }: ObservedMutationCtx, check: Parameters<typeof capBreach>[0]) {
  const breach = capBreach(check);
  const usage = breach ?? tightestCap(check);
  event.set({
    group_qualified: check.candidate.groupQualified,
    cap_outcome: breach === null ? "passed" : "breached",
    ...(usage !== null && { ...capFields(usage), cap_count: usage.count }),
  });
  if (breach === null) return;
  const { count: _count, ...broken } = breach;
  refuse({ code: "capReached", ...broken });
}

// Each Team's live roster size, read once per check.
function liveSizeCache(db: DatabaseReader) {
  const sizes = new Map<Id<"teams">, number>();
  return async (teamId: Id<"teams">) => {
    let size = sizes.get(teamId);
    if (size === undefined) {
      size = (await liveRoster(db, teamId)).length;
      sizes.set(teamId, size);
    }
    return size;
  };
}

// The open and approved Entries a Cap counts in `[start, end)`, the candidate
// itself left out: its Team's, and, when a Cap is per User, each roster
// member's on any Team.
async function entriesInWindow(
  db: DatabaseReader,
  competition: Doc<"competitions">,
  candidate: CapCandidate,
  { start, end }: { start: number; end: number },
) {
  const inRange = (entry: Doc<"entries">) =>
    entry._id !== candidate.entryId &&
    entry.occurredAt >= start &&
    entry.occurredAt < end &&
    (isOpen(entry) || entry.status === "approved");

  const entries = new Map<Id<"entries">, Doc<"entries">>();
  const teamEntries = await db
    .query("entries")
    .withIndex("by_team_and_occurredAt", (q) =>
      q.eq("teamId", candidate.teamId).gte("occurredAt", start).lt("occurredAt", end),
    )
    .collect();
  for (const entry of teamEntries.filter(inRange)) entries.set(entry._id, entry);

  if (!competition.config.caps.some((cap) => cap.scope === "user")) return entries;
  for (const userId of candidate.roster) {
    const participations = await db
      .query("participations")
      .withIndex("by_user_and_competition", (q) =>
        q.eq("userId", userId).eq("competitionId", competition._id),
      )
      .collect();
    for (const { entryId } of participations) {
      if (entries.has(entryId)) continue;
      const entry = await db.get("entries", entryId);
      if (entry !== null && inRange(entry)) entries.set(entryId, entry);
    }
  }
  return entries;
}

// An approved Entry's Basis `groupQualified`, read from its first award row.
// Undefined for an unapproved Entry, or an approved one that awarded nothing.
async function approvedGroupQualified(db: DatabaseReader, entry: Doc<"entries">) {
  if (entry.status !== "approved") return undefined;
  const row = await db
    .query("ledger")
    .withIndex("by_entry", (q) => q.eq("source.entryId", entry._id))
    .first();
  return row !== null && "groupQualified" in row.basis ? row.basis.groupQualified : undefined;
}

// ── Transitions on the call's event ──────────────────────────────────────────

/** The whole milliseconds since `instant`; a `_creationTime` has a fraction. */
export function msSince(instant: number): number {
  return Math.max(0, Math.round(Date.now() - instant));
}

/**
 * What a review's product event and wide event share: `from`, the status it found, and `wait_ms`, how
 * long the row had been in it. A pending row waits since `pendingSince`, a reviewed one since that review.
 */
export function reviewFields<From extends string>(
  from: From,
  { reviewedAt, updatedAt }: { reviewedAt?: number; updatedAt: number },
  pendingSince: number,
  reviewedBy: Id<"users"> | undefined,
) {
  return {
    review_mode: reviewedBy === undefined ? "auto" : "manual",
    from,
    wait_ms: msSince(from === "pending" ? pendingSince : (reviewedAt ?? updatedAt)),
  } as const;
}

// An Entry's own ids, for a product event. A cascade can reach Entries of
// several Competitions in one call, so each event names its own.
function entryRef(entry: Doc<"entries">) {
  return { entry_id: entry._id, competition_id: entry.competitionId };
}

// ── Approval ─────────────────────────────────────────────────────────────────

/**
 * Approves an Entry, the manual and the auto path alike: scores it with every
 * Participation counted against the Team's live size now, awards the split in
 * roster order, and tells every Participation User their own Award. Under auto
 * review `reviewedBy` is absent and `createdBy` is the member whose fulfilment
 * triggered it.
 */
export async function approveEntry(
  ctx: ObservedMutationCtx,
  entry: Doc<"entries">,
  { reviewedBy, createdBy }: { reviewedBy?: Id<"users">; createdBy: Id<"users"> },
): Promise<void> {
  const competition = (await ctx.db.get("competitions", entry.competitionId))!;
  const participations = await participationsOf(ctx.db, entry._id);
  const teamSize = (await liveRoster(ctx.db, entry.teamId)).length;
  const score = scoreEntry(competition.config, {
    tierKey: entry.tier,
    fulfilledCount: participations.length,
    teamSize,
  });

  const rows = await awardEntry(ctx, {
    entry,
    points: score.points,
    basis: {
      configVersion: competition.configVersion,
      tierKey: entry.tier,
      tierPoints: score.tierPoints,
      groupQualified: score.groupQualified,
      fulfilledCount: participations.length,
      teamSize,
    },
    recipients: participations.map((p) => ({ userId: p.userId, participationId: p._id })),
    createdBy,
  });

  const now = Date.now();
  await ctx.db.patch("entries", entry._id, {
    status: "approved",
    reviewedAt: now,
    updatedAt: now,
    ...(reviewedBy !== undefined && { reviewedBy }),
  });
  const from = entry.status === "rejected" ? "rejected" : "pending";
  const review = reviewFields(from, entry, entry.reviewableAt ?? entry.updatedAt, reviewedBy);
  ctx.event.queue("entry_approved", { ...entryRef(entry), ...review });
  ctx.event.set({ ...review, to: "approved", group_qualified: score.groupQualified });

  for (const { userId } of participations) {
    await notify(ctx, {
      competitionId: entry.competitionId,
      ...(reviewedBy !== undefined && { actorId: reviewedBy }),
      recipients: [userId],
      event: {
        kind: "entryApproved",
        entryId: entry._id,
        teamId: entry.teamId,
        amount: rows
          .filter((row) => row.userId === userId)
          .reduce((sum, row) => sum + row.amount, 0),
        teamAmount: score.points,
        groupQualified: score.groupQualified,
      },
    });
  }
}

// Moves an `incomplete` Entry whose every Participation is fulfilled to
// `pending`, and through auto approval under `review.entries: auto`.
// `triggeredBy` is the member whose act completed it.
async function settleIfComplete(
  ctx: ObservedMutationCtx,
  entryId: Id<"entries">,
  triggeredBy: Id<"users">,
) {
  const entry = (await ctx.db.get("entries", entryId))!;
  if (entry.status !== "incomplete") return;
  const participations = await participationsOf(ctx.db, entryId);
  if (participations.some((p) => p.fulfilledAt === undefined)) return;

  const now = Date.now();
  await ctx.db.patch("entries", entryId, { status: "pending", reviewableAt: now, updatedAt: now });
  ctx.event.queue("entry_became_reviewable", {
    ...entryRef(entry),
    since_entry_ms: msSince(entry._creationTime),
  });
  ctx.event.set({ to: "pending" });
  const competition = (await ctx.db.get("competitions", entry.competitionId))!;
  if (competition.config.review.entries === "auto") {
    await approveEntry(ctx, (await ctx.db.get("entries", entryId))!, { createdBy: triggeredBy });
  }
  // Where the call found the Entry, even when an auto approval followed.
  ctx.event.set({ from: "incomplete" });
}

async function insertEvidence(
  ctx: MutationCtx,
  participation: Doc<"participations">,
  storageIds: readonly Id<"_storage">[],
) {
  for (const storageId of await consumeUploads(ctx, participation.userId, storageIds)) {
    await ctx.db.insert("evidence", {
      owner: { kind: "participation", participationId: participation._id },
      competitionId: participation.competitionId,
      kind: "image",
      storageId,
      createdBy: participation.userId,
      updatedAt: Date.now(),
    });
  }
}

// ── Writes ───────────────────────────────────────────────────────────────────

/**
 * Records an Entry for the caller's Team. The caller is the first roster
 * member, fulfilled by their own Evidence; `roster` lists the others, and a
 * repeat is dropped. Caps are checked before anything is written. Each other
 * member is asked to fulfil.
 */
export const create = mutation({
  args: {
    competitionId: v.id("competitions"),
    tier: v.string(),
    occurredAt: v.number(),
    description: v.optional(v.string()),
    roster: v.array(v.id("users")),
    storageIds: v.array(v.id("_storage")),
  },
  handler: async (ctx, args): Promise<Id<"entries">> => {
    // The caller's live Team, in an `active` Competition.
    const { user, team, competition } = await callerTeam(ctx, args.competitionId);
    requireActive(competition);

    checkOccurredAt(competition, args.occurredAt);
    checkTier(competition, args.tier);
    const description = checkedDescription(args.description);
    const liveIds = new Set((await liveRoster(ctx.db, team._id)).map((m) => m.userId));
    const roster = [...new Set([user._id, ...args.roster])];
    if (roster.some((userId) => !liveIds.has(userId))) refuse("notOnTeam");
    checkEvidenceCount(competition, args.storageIds.length);

    await checkCaps(ctx, competition, {
      teamId: team._id,
      roster,
      occurredAt: args.occurredAt,
      tierKey: args.tier,
    });

    const now = Date.now();
    const entryId = await ctx.db.insert("entries", {
      teamId: team._id,
      competitionId: competition._id,
      tier: args.tier,
      occurredAt: args.occurredAt,
      ...(description !== undefined && { description }),
      status: "incomplete",
      createdBy: user._id,
      updatedAt: now,
    });
    for (const userId of roster) {
      const participationId = await ctx.db.insert("participations", {
        entryId,
        userId,
        teamId: team._id,
        competitionId: competition._id,
        ...(userId === user._id && { fulfilledAt: now }),
        createdBy: user._id,
        updatedAt: now,
      });
      if (userId === user._id) {
        await insertEvidence(
          ctx,
          (await ctx.db.get("participations", participationId))!,
          args.storageIds,
        );
      }
    }

    const recorded = {
      entry_id: entryId,
      team_id: team._id,
      tier: args.tier,
      roster_size: roster.length,
      evidence_count: args.storageIds.length,
    };
    ctx.event.queue("entry_created", recorded);
    ctx.event.set({ ...recorded, to: "incomplete" });

    await notify(ctx, {
      competitionId: competition._id,
      actorId: user._id,
      recipients: roster.slice(1),
      event: { kind: "participationRequested", entryId, teamId: team._id },
    });
    await settleIfComplete(ctx, entryId, user._id);
    return entryId;
  },
});

// ── Visibility ───────────────────────────────────────────────────────────────

// An Entry the caller may read, with what decides it: the Team's live members
// and anyone with `review` on the Team see every status, any signed-in User an
// `approved` one. Anyone else, and a deleted Entry, is `notFound`.
async function readableEntry(
  ctx: QueryCtx & MaybeEvent,
  entryId: Id<"entries">,
  userId: Id<"users">,
) {
  const entry = await ctx.db.get("entries", entryId);
  if (entry === null || entry.status === "deleted") return refuse("notFound");
  ctx.event?.set({ entry_id: entryId, team_id: entry.teamId });
  const competition = (await ctx.db.get("competitions", entry.competitionId))!;
  const grants = await callerGrants(ctx, userId, competition._id);
  const onTeam = grants.teamMember?.teamId === entry.teamId;
  if (!onTeam && !can(grants, "review", { teamId: entry.teamId }) && entry.status !== "approved") {
    return refuse("notFound");
  }
  return { entry, competition, grants, onTeam };
}

/**
 * Fulfils the caller's Participation with their Evidence, or, once fulfilled,
 * replaces its Evidence set: the old rows and objects are deleted and
 * `fulfilledAt` kept. The last fulfilment moves the Entry to `pending`, and
 * through auto approval under `review.entries: auto`.
 */
export const fulfil = mutation({
  args: { entryId: v.id("entries"), storageIds: v.array(v.id("_storage")) },
  handler: async (ctx, { entryId, storageIds }): Promise<null> => {
    const {
      user,
      entry,
      own: participation,
      competition,
    } = await writableEntry(ctx, entryId, isParticipant);
    ctx.event.set({ participation_id: participation._id, evidence_count: storageIds.length });
    checkEvidenceCount(competition, storageIds.length);

    await deleteEvidenceOf(ctx, participation._id);
    await insertEvidence(ctx, participation, storageIds);
    if (participation.fulfilledAt === undefined) {
      const now = Date.now();
      await ctx.db.patch("participations", participation._id, { fulfilledAt: now, updatedAt: now });
      const since_entry_ms = msSince(entry._creationTime);
      ctx.event.queue("participation_fulfilled", {
        entry_id: entryId,
        evidence_count: storageIds.length,
        since_entry_ms,
      });
      ctx.event.set({ since_entry_ms });
    }

    await settleIfComplete(ctx, entryId, user._id);
    return null;
  },
});

// ── Edits ────────────────────────────────────────────────────────────────────

// The caller of a write to an existing Entry, with what decides their Authority
// over it: their grants and their own Participation, if any.
type Caller = {
  user: Doc<"users">;
  entry: Doc<"entries">;
  grants: LoadedGrants;
  own: Doc<"participations"> | null;
};
type Participant = Caller & { own: Doc<"participations"> };

// Who may change an Entry's fields, roster or existence: its creator, or
// anyone with `captainTeam` on its Team (the Captain, or an Admin).
function managesEntry({ user, entry, grants }: Caller): boolean {
  return entry.createdBy === user._id || can(grants, "captainTeam", { teamId: entry.teamId });
}

// Who may fulfil an Entry, or replace their Evidence: a roster member.
function isParticipant(caller: Caller): caller is Participant {
  return caller.own !== null;
}

// Who may withdraw: a roster member other than the creator, not yet fulfilled.
function mayWithdraw(caller: Caller): caller is Participant {
  return (
    isParticipant(caller) &&
    caller.own.fulfilledAt === undefined &&
    caller.entry.createdBy !== caller.user._id
  );
}

// An Entry's writes need its Team live and its Competition `active`.
async function requireWritableTeam(
  db: DatabaseReader,
  teamId: Id<"teams">,
  competition: Doc<"competitions">,
) {
  const team = await db.get("teams", teamId);
  if (team === null || team.deletedAt !== undefined) return refuse("notFound");
  requireActive(competition);
}

/**
 * An open Entry the caller may write, in the lifecycle refusal order every
 * write to an existing Entry shares: `notFound` for one they cannot see,
 * `forbidden` unless `may` allows them, `notFound` for a soft-deleted Team, the
 * Competition-status refusals, then `invalidTransition` for an Entry that is not
 * open. Returns the `Caller` `may` judged, narrowed by it, and the Competition.
 */
async function writableEntry<C extends Caller>(
  ctx: MutationCtx,
  entryId: Id<"entries">,
  may: (caller: Caller) => caller is C,
): Promise<C & { competition: Doc<"competitions"> }>;
async function writableEntry(
  ctx: MutationCtx,
  entryId: Id<"entries">,
  may: (caller: Caller) => boolean,
): Promise<Caller & { competition: Doc<"competitions"> }>;
async function writableEntry(
  ctx: MutationCtx,
  entryId: Id<"entries">,
  may: (caller: Caller) => boolean,
) {
  const user = await requireUser(ctx);
  const { entry, competition, grants } = await readableEntry(ctx, entryId, user._id);
  const caller: Caller = {
    user,
    entry,
    grants,
    own: await participationOf(ctx.db, entryId, user._id),
  };
  if (!may(caller)) return refuse("forbidden");
  await requireWritableTeam(ctx.db, entry.teamId, competition);
  if (!isOpen(entry)) return refuse("invalidTransition");
  return { ...caller, competition };
}

/**
 * Changes an open Entry's Tier, description or `occurredAt`. A moved
 * `occurredAt` is checked against the window and the Caps again; a blank
 * description clears it.
 */
export const update = mutation({
  args: {
    entryId: v.id("entries"),
    tier: v.optional(v.string()),
    description: v.optional(v.string()),
    occurredAt: v.optional(v.number()),
  },
  handler: async (ctx, args): Promise<null> => {
    const { entry, competition } = await writableEntry(ctx, args.entryId, managesEntry);
    const tier = args.tier ?? entry.tier;
    if (args.tier !== undefined) checkTier(competition, args.tier);
    const description =
      args.description === undefined ? entry.description : checkedDescription(args.description);
    const occurredAt = args.occurredAt ?? entry.occurredAt;
    if (occurredAt !== entry.occurredAt) {
      checkOccurredAt(competition, occurredAt);
      await checkCaps(ctx, competition, {
        entryId: entry._id,
        teamId: entry.teamId,
        roster: (await participationsOf(ctx.db, entry._id)).map((p) => p.userId),
        occurredAt,
        tierKey: tier,
      });
    }

    await ctx.db.patch("entries", entry._id, {
      tier,
      description,
      occurredAt,
      updatedAt: Date.now(),
    });
    return null;
  },
});

/**
 * Adds live Team members to an open Entry's roster, after the members already
 * on it; a repeat is dropped. Caps are checked with them on the roster. Each
 * added member is asked to fulfil, and a `pending` Entry goes back to
 * `incomplete` until they do.
 */
export const addMembers = mutation({
  args: { entryId: v.id("entries"), userIds: v.array(v.id("users")) },
  handler: async (ctx, { entryId, userIds }): Promise<null> => {
    const { user, entry, competition } = await writableEntry(ctx, entryId, managesEntry);
    const liveIds = new Set((await liveRoster(ctx.db, entry.teamId)).map((m) => m.userId));
    if (userIds.some((userId) => !liveIds.has(userId))) refuse("notOnTeam");
    const roster = (await participationsOf(ctx.db, entryId)).map((p) => p.userId);
    const added = [...new Set(userIds)].filter((userId) => !roster.includes(userId));
    if (added.length === 0) return null;

    await checkCaps(ctx, competition, {
      entryId,
      teamId: entry.teamId,
      roster: [...roster, ...added],
      occurredAt: entry.occurredAt,
      tierKey: entry.tier,
    });

    const now = Date.now();
    for (const userId of added) {
      await ctx.db.insert("participations", {
        entryId,
        userId,
        teamId: entry.teamId,
        competitionId: entry.competitionId,
        createdBy: user._id,
        updatedAt: now,
      });
    }
    await ctx.db.patch("entries", entryId, { status: "incomplete", updatedAt: now });
    ctx.event.set({
      roster_size: roster.length + added.length,
      ...(entry.status === "pending" && { from: "pending", to: "incomplete" }),
    });
    await notify(ctx, {
      competitionId: entry.competitionId,
      actorId: user._id,
      recipients: added,
      event: { kind: "participationRequested", entryId, teamId: entry.teamId },
    });
    return null;
  },
});

/**
 * Takes a Participation off its open Entry: deletes it with its Evidence rows
 * and stored images, then moves the Entry to `pending` (and through auto
 * approval, credited to `actorId`) when everyone left is fulfilled. Silent.
 * Shared by removal, withdrawal and departures; the caller has already refused
 * the creator's Participation.
 */
export async function dropParticipation(
  ctx: ObservedMutationCtx,
  participation: Doc<"participations">,
  actorId: Id<"users">,
): Promise<void> {
  ctx.event.set({ participation_id: participation._id });
  await deleteEvidenceOf(ctx, participation._id);
  await ctx.db.delete("participations", participation._id);
  await settleIfComplete(ctx, participation.entryId, actorId);
}

/**
 * Marks an open Entry `deleted` and deletes every Participation's Evidence
 * rows and stored images; the Participation rows stay as audit. `deletedBy`
 * is absent when a cascade deletes it. Silent.
 */
export async function deleteEntry(
  ctx: ObservedMutationCtx,
  entry: Doc<"entries">,
  deletedBy?: Id<"users">,
): Promise<void> {
  for (const participation of await participationsOf(ctx.db, entry._id)) {
    await deleteEvidenceOf(ctx, participation._id);
  }
  const now = Date.now();
  await ctx.db.patch("entries", entry._id, {
    status: "deleted",
    deletedAt: now,
    ...(deletedBy !== undefined && { deletedBy }),
    updatedAt: now,
  });
  ctx.event.queue("entry_withdrawn", entryRef(entry));
  ctx.event.set({ from: entry.status, to: "deleted" });
}

// ── Departures ───────────────────────────────────────────────────────────────

/**
 * The departure rule for one open Entry and the departing User: an Entry they
 * created is deleted (`deletedBy` absent from a cascade); otherwise their
 * unfulfilled Participation is dropped, which can move the Entry to `pending`.
 * A fulfilled Participation stays. Silent. Auto approval is credited to the
 * actor, or to the departing User when a cascade has none.
 */
async function departEntry(
  ctx: ObservedMutationCtx,
  entry: Doc<"entries">,
  userId: Id<"users">,
  deletedBy: Id<"users"> | undefined,
): Promise<void> {
  if (!isOpen(entry)) return;
  const row = oneOfMany(ctx);
  if (entry.createdBy === userId) {
    row.event.add({ entry_ids: entry._id });
    await deleteEntry(row, entry, deletedBy);
    return;
  }
  const participation = await participationOf(ctx.db, entry._id, userId);
  if (participation === null || participation.fulfilledAt !== undefined) return;
  row.event.add({ entry_ids: entry._id });
  await dropParticipation(row, participation, deletedBy ?? userId);
}

/**
 * A member leaves or is removed from the Team: applies the departure rule to
 * every open Entry of the Team. Call it after the stint has ended, so an auto
 * approval it causes sizes the Team without them.
 */
export async function departTeamEntries(
  ctx: ObservedMutationCtx,
  teamId: Id<"teams">,
  userId: Id<"users">,
  actorId: Id<"users">,
): Promise<void> {
  for (const entry of await openEntriesOf(ctx.db, teamId)) {
    await departEntry(ctx, entry, userId, actorId);
  }
}

/**
 * A Team is soft-deleted: every open Entry of it is deleted with its Evidence.
 * `deletedBy` is the actor, absent from the User deletion cascade. Silent.
 */
export async function deleteTeamEntries(
  ctx: ObservedMutationCtx,
  teamId: Id<"teams">,
  deletedBy: Id<"users"> | undefined,
): Promise<void> {
  const row = oneOfMany(ctx);
  for (const entry of await openEntriesOf(ctx.db, teamId)) {
    row.event.add({ entry_ids: entry._id });
    await deleteEntry(row, entry, deletedBy);
  }
}

/**
 * The User deletion cascade's Entries leg, run after the Teams leg. The Teams
 * leg has already ended the User's stints, so this keys off their
 * Participations: in `registration` and `active` Competitions each open Entry
 * gets the departure rule with no actor. Ended Competitions are frozen. Then
 * the User's `pendingUploads` are purged, in every Competition.
 */
export async function leaveEntriesOnDeletion(
  ctx: ObservedMutationCtx,
  userId: Id<"users">,
): Promise<void> {
  const participations = await ctx.db
    .query("participations")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();
  for (const participation of participations) {
    const competition = await ctx.db.get("competitions", participation.competitionId);
    if (competition?.status !== "registration" && competition?.status !== "active") continue;
    const entry = await ctx.db.get("entries", participation.entryId);
    if (entry !== null) await departEntry(ctx, entry, userId, undefined);
  }
  await purgePendingUploads(ctx, userId);
}

async function openEntriesOf(db: DatabaseReader, teamId: Id<"teams">) {
  const open: Doc<"entries">[] = [];
  for (const status of ["incomplete", "pending"] as const) {
    open.push(
      ...(await db
        .query("entries")
        .withIndex("by_team_and_status", (q) => q.eq("teamId", teamId).eq("status", status))
        .collect()),
    );
  }
  return open;
}

/**
 * Takes a member other than the creator off an open Entry's roster, deleting
 * their Participation and its Evidence.
 */
export const removeMember = mutation({
  args: { entryId: v.id("entries"), userId: v.id("users") },
  handler: async (ctx, { entryId, userId }): Promise<null> => {
    const { user, entry } = await writableEntry(ctx, entryId, managesEntry);
    if (userId === entry.createdBy) return refuse("forbidden");
    const participation = await participationOf(ctx.db, entryId, userId);
    if (participation === null) return refuse("notFound");
    await dropParticipation(ctx, participation, user._id);
    return null;
  },
});

/**
 * Takes the caller's own unfulfilled Participation off an open Entry they did
 * not create.
 */
export const withdraw = mutation({
  args: { entryId: v.id("entries") },
  handler: async (ctx, { entryId }): Promise<null> => {
    const { user, own } = await writableEntry(ctx, entryId, mayWithdraw);
    await dropParticipation(ctx, own, user._id);
    return null;
  },
});

/** Deletes an open Entry and its Evidence. */
export const remove = mutation({
  args: { entryId: v.id("entries") },
  handler: async (ctx, { entryId }): Promise<null> => {
    const { user, entry } = await writableEntry(ctx, entryId, managesEntry);
    await deleteEntry(ctx, entry, user._id);
    return null;
  },
});

// ── Reads ────────────────────────────────────────────────────────────────────

async function rosterView(
  db: DatabaseReader,
  participations: Doc<"participations">[],
): Promise<EntryRosterMember<Id<"users">>[]> {
  return Promise.all(
    participations.map(async (p) => ({
      userId: p.userId,
      user: userIdentity(await db.get("users", p.userId)),
      fulfilled: p.fulfilledAt !== undefined,
    })),
  );
}

/**
 * One Entry with its roster and what the viewer may do with it, on the rules
 * its writes refuse by. Evidence ids come only with `viewEvidence` on the Team;
 * a viewer with `review` on it also gets what approving would award now.
 */
export const get = query({
  args: { entryId: v.id("entries") },
  handler: async (ctx, { entryId }) => {
    const user = await requireUser(ctx);
    const { entry, competition, grants } = await readableEntry(ctx, entryId, user._id);
    const target = { teamId: entry.teamId };
    const participations = await participationsOf(ctx.db, entryId);
    const roster = await rosterView(ctx.db, participations);
    const viewEvidence = can(grants, "viewEvidence", target);
    const review = can(grants, "review", target);
    const caller: Caller = {
      user,
      entry,
      grants,
      own: participations.find((p) => p.userId === user._id) ?? null,
    };
    const teamSize = (await liveRoster(ctx.db, entry.teamId)).length;
    const team = (await ctx.db.get("teams", entry.teamId))!;

    return {
      entryId: entry._id,
      teamId: entry.teamId,
      teamName: team.name,
      createdAt: entry._creationTime,
      competitionId: entry.competitionId,
      tier: entry.tier,
      tierLabel: tierLabel(competition, entry.tier),
      occurredAt: entry.occurredAt,
      timezone: competition.config.timezone,
      ...entryNotes(entry),
      status: entry.status,
      createdBy: entry.createdBy,
      participations: await Promise.all(
        participations.map(async (p, i) => ({
          participationId: p._id,
          ...roster[i]!,
          ...(p.fulfilledAt !== undefined && { fulfilledAt: p.fulfilledAt }),
          ...(viewEvidence && {
            evidenceIds: (await evidenceOf(ctx.db, p._id)).map((row) => row._id),
          }),
        })),
      ),
      // Newest first: the points it earned and any Reversals of them, each linkable in the Ledger.
      ledger: await Promise.all(
        (await entryLedger(ctx.db, entryId))
          .sort((a, b) => b._creationTime - a._creationTime)
          .map((row) => ledgerRowView(ctx, row)),
      ),
      ...entryAbilities(competition, caller, review),
      ...(review && {
        preview: {
          ...scoreEntry(competition.config, {
            tierKey: entry.tier,
            fulfilledCount: participations.length,
            teamSize,
          }),
          fulfilledCount: participations.length,
          teamSize,
        },
      }),
    };
  },
});

// The Entry's optional text and review time, each only when set.
function entryNotes(entry: Doc<"entries">) {
  return {
    ...(entry.description !== undefined && { description: entry.description }),
    ...(entry.rejectionReason !== undefined && { rejectionReason: entry.rejectionReason }),
    ...(entry.reviewedAt !== undefined && { reviewedAt: entry.reviewedAt }),
  };
}

// What `caller` may do with the Entry now, on the rules its writes refuse by;
// `review` is whether they hold it on the Entry's Team.
function entryAbilities(competition: Doc<"competitions">, caller: Caller, review: boolean) {
  const { entry } = caller;
  const writable = competition.status === "active" && isOpen(entry);
  const reviewing = review && competition.status === "active";
  return {
    canEdit: writable && managesEntry(caller),
    canWithdraw: writable && mayWithdraw(caller),
    canFulfil: writable && isParticipant(caller),
    // The `from` statuses `approve` and `reject` accept.
    canApprove: reviewing && ["pending", "rejected"].includes(entry.status),
    canReject: reviewing && ["pending", "approved"].includes(entry.status),
  };
}

export const ENTRY_LIST_MAX = 100;

// An Entry's Ledger rows, its awards and any Reversals of them.
function entryLedger(db: DatabaseReader, entryId: Id<"entries">) {
  return db
    .query("ledger")
    .withIndex("by_entry", (q) => q.eq("source.entryId", entryId))
    .collect();
}

// What an approved Entry earned now, net of Reversals; nothing for any other status.
async function earnedPoints(db: DatabaseReader, entry: Doc<"entries">) {
  if (entry.status !== "approved") return {};
  const rows = await entryLedger(db, entry._id);
  return { points: rows.reduce((sum, row) => sum + row.amount, 0) };
}

// A Team's Entries, newest `occurredAt` first.
export function teamEntriesNewestFirst(db: DatabaseReader, teamId: Id<"teams">) {
  return db
    .query("entries")
    .withIndex("by_team_and_occurredAt", (q) => q.eq("teamId", teamId))
    .order("desc");
}

// The viewer of a Competition's review queue: anyone with a Competition role or
// Admin. `ownTeamId` is the Team left out of their queue, since they cannot
// review it, unless they are an Admin.
export async function reviewQueueViewer(ctx: QueryCtx, competitionId: Id<"competitions">) {
  const user = await requireUser(ctx);
  const grants = await loadGrants(ctx.db, user._id, competitionId);
  const isAdmin = grants.systemRoles.includes("admin");
  if (grants.competitionRole === undefined && !isAdmin) return refuse("forbidden");
  const competition = await ctx.db.get("competitions", competitionId);
  if (competition === null) return refuse("notFound");
  return { competition, ownTeamId: isAdmin ? undefined : grants.teamMember?.teamId };
}

const listFilter = v.union(
  v.literal("all"),
  v.literal("needsMe"),
  v.literal("incomplete"),
  v.literal("pending"),
  v.literal("approved"),
  v.literal("rejected"),
);

/**
 * The viewer's own Team's Entries, newest `occurredAt` first, deleted ones left
 * out. `needsMe` keeps the open Entries waiting on the viewer's Fulfilment;
 * a status keeps that status. One row past the limit is read to learn whether
 * more remain.
 */
export const listForTeam = query({
  args: { competitionId: v.id("competitions"), filter: listFilter, limit: v.number() },
  handler: async (ctx, { competitionId, filter, limit }) => {
    const user = await requireUser(ctx);
    const { teamMember } = await loadGrants(ctx.db, user._id, competitionId);
    if (teamMember === undefined) return refuse("forbidden");
    const competition = await ctx.db.get("competitions", competitionId);
    if (competition === null) return refuse("notFound");

    const { page, hasMore } = await takePage(
      ctx.db
        .query("entries")
        .withIndex("by_team_and_occurredAt", (q) => q.eq("teamId", teamMember.teamId))
        .order("desc"),
      clampLimit(limit, ENTRY_LIST_MAX),
      (entry) => entryIfListed(ctx.db, entry, filter, user._id),
    );

    return {
      rows: await Promise.all(
        page.map(async ({ entry, participations }) => ({
          entryId: entry._id,
          tier: entry.tier,
          tierLabel: tierLabel(competition, entry.tier),
          occurredAt: entry.occurredAt,
          status: entry.status,
          ...(await earnedPoints(ctx.db, entry)),
          ...(entry.rejectionReason !== undefined && { rejectionReason: entry.rejectionReason }),
          roster: await rosterView(ctx.db, participations),
        })),
      ),
      hasMore,
    };
  },
});

// An Entry with its Participations when `filter` keeps it, else null: never a
// deleted one; `needsMe` an open one waiting on `userId`'s Fulfilment; a status
// that status.
async function entryIfListed(
  db: DatabaseReader,
  entry: Doc<"entries">,
  filter: Infer<typeof listFilter>,
  userId: Id<"users">,
) {
  if (entry.status === "deleted") return null;
  if (filter !== "all" && filter !== "needsMe" && entry.status !== filter) return null;
  const participations = await participationsOf(db, entry._id);
  const waitsOnUser =
    isOpen(entry) && participations.some((p) => p.userId === userId && p.fulfilledAt === undefined);
  if (filter === "needsMe" && !waitsOnUser) return null;
  return { entry, participations };
}

// ── Review ───────────────────────────────────────────────────────────────────

// The Entry a review mutation acts on, after the shared refusals: `review` on
// its Team, a live Team, an `active` Competition, and `from` equal to the
// stored status.
async function reviewableEntry(
  ctx: MutationCtx,
  entryId: Id<"entries">,
  from: Doc<"entries">["status"],
) {
  const user = await requireUser(ctx);
  const { entry, competition, grants } = await readableEntry(ctx, entryId, user._id);
  if (!can(grants, "review", { teamId: entry.teamId })) return refuse("forbidden");
  await requireWritableTeam(ctx.db, entry.teamId, competition);
  if (entry.status !== from) return refuse("invalidTransition");
  return { user, entry, competition };
}

/**
 * Approves a `pending` Entry, or re-approves a `rejected` one after checking
 * it against the Caps as it stands. Re-approval scores under the current
 * Configuration and clears the rejection reason.
 */
export const approve = mutation({
  args: { entryId: v.id("entries"), from: v.union(v.literal("pending"), v.literal("rejected")) },
  handler: async (ctx, { entryId, from }): Promise<null> => {
    const { user, entry, competition } = await reviewableEntry(ctx, entryId, from);
    if (from === "rejected") {
      await checkCaps(ctx, competition, {
        entryId,
        teamId: entry.teamId,
        roster: (await participationsOf(ctx.db, entryId)).map((p) => p.userId),
        occurredAt: entry.occurredAt,
        tierKey: entry.tier,
      });
      await ctx.db.patch("entries", entryId, { rejectionReason: undefined });
    }
    await approveEntry(ctx, entry, { reviewedBy: user._id, createdBy: user._id });
    return null;
  },
});

/**
 * Rejects a `pending` Entry, or an `approved` one, whose Awards are reversed
 * with the same reason. Every Participation User hears why, and whether points
 * were taken back.
 */
export const reject = mutation({
  args: {
    entryId: v.id("entries"),
    from: v.union(v.literal("pending"), v.literal("approved")),
    reason: v.string(),
  },
  handler: async (ctx, { entryId, from, reason: rawReason }): Promise<null> => {
    const { user, entry } = await reviewableEntry(ctx, entryId, from);
    const reason = validatedReason(rawReason);

    const reversals = await reverseSource(
      ctx,
      { kind: "entry", entryId },
      { reason, createdBy: user._id },
    );
    const now = Date.now();
    await ctx.db.patch("entries", entryId, {
      status: "rejected",
      rejectionReason: reason,
      reviewedAt: now,
      reviewedBy: user._id,
      updatedAt: now,
    });
    const pendingSince = entry.reviewableAt ?? entry.updatedAt;
    const review = reviewFields(from, entry, pendingSince, user._id);
    ctx.event.queue("entry_rejected", { ...entryRef(entry), ...review });
    ctx.event.set({ ...review, to: "rejected" });

    await notify(ctx, {
      competitionId: entry.competitionId,
      actorId: user._id,
      recipients: (await participationsOf(ctx.db, entryId)).map((p) => p.userId),
      event: {
        kind: "entryRejected",
        entryId,
        teamId: entry.teamId,
        reason,
        reversed: reversals.length > 0,
      },
    });
    return null;
  },
});

/**
 * The Competition's `pending` Entries, oldest recorded first, for anyone with a
 * Competition role or Admin. The viewer's own Team is left out, since they
 * cannot review it, unless they are an Admin. One row past the limit is read to
 * learn whether more remain.
 */
export const reviewQueue = query({
  args: { competitionId: v.id("competitions"), limit: v.number() },
  handler: async (ctx, { competitionId, limit }) => {
    const { competition, ownTeamId } = await reviewQueueViewer(ctx, competitionId);

    const { page, hasMore } = await takePage(
      ctx.db
        .query("entries")
        .withIndex("by_competition_and_status", (q) =>
          q.eq("competitionId", competitionId).eq("status", "pending"),
        ),
      clampLimit(limit, ENTRY_LIST_MAX),
      (entry) => (entry.teamId === ownTeamId ? null : entry),
    );

    const liveSize = liveSizeCache(ctx.db);
    return {
      rows: await Promise.all(
        page.map(async (entry) => {
          const participations = await participationsOf(ctx.db, entry._id);
          const evidence = await Promise.all(participations.map((p) => evidenceOf(ctx.db, p._id)));
          // What approving would award now, as `entries.get`'s preview reads it.
          const { points } = scoreEntry(competition.config, {
            tierKey: entry.tier,
            fulfilledCount: participations.length,
            teamSize: await liveSize(entry.teamId),
          });
          return {
            entryId: entry._id,
            // Soft-deleting a Team deletes its open Entries, so the Team is live.
            team: { teamId: entry.teamId, name: (await ctx.db.get("teams", entry.teamId))!.name },
            tier: entry.tier,
            tierLabel: tierLabel(competition, entry.tier),
            occurredAt: entry.occurredAt,
            createdAt: entry._creationTime,
            points,
            rosterSize: participations.length,
            evidenceCount: evidence.reduce((sum, rows) => sum + rows.length, 0),
          };
        }),
      ),
      hasMore,
    };
  },
});

/**
 * A Team's approved Entries, newest `occurredAt` first, open to anyone, signed
 * out included, on the Ledger's visibility rule: a draft's Team needs
 * `viewDraft`, a soft-deleted one `manageCompetition`. Each row carries its
 * roster and the Entry's Ledger total; never Evidence.
 */
export const listApproved = query({
  args: { teamId: v.id("teams"), limit: v.number() },
  handler: async (ctx, { teamId, limit }) => {
    const { competition } = await visibleTeam(ctx, teamId);

    const { page, hasMore } = await takePage(
      teamEntriesNewestFirst(ctx.db, teamId),
      clampLimit(limit, ENTRY_LIST_MAX),
      (entry) => (entry.status === "approved" ? entry : null),
    );

    return {
      rows: await Promise.all(
        page.map(async (entry) => {
          const ledger = await entryLedger(ctx.db, entry._id);
          return {
            entryId: entry._id,
            tier: entry.tier,
            tierLabel: tierLabel(competition, entry.tier),
            occurredAt: entry.occurredAt,
            roster: (await rosterView(ctx.db, await participationsOf(ctx.db, entry._id))).map(
              ({ userId, user }) => ({ userId, user }),
            ),
            points: ledger.reduce((sum, row) => sum + row.amount, 0),
          };
        }),
      ),
      hasMore,
    };
  },
});

/**
 * What the Record Entry and Fulfilment forms offer: the Competition's Tiers in
 * configured order and how many images a Participation takes. Tier labels are
 * public on the Ledger, so any signed-in User may ask.
 */
export const formOptions = query({
  args: { competitionId: v.id("competitions") },
  handler: async (ctx, { competitionId }) => {
    await requireUser(ctx);
    const competition = await ctx.db.get("competitions", competitionId);
    if (competition === null) return refuse("notFound");
    const { min, max } = competition.config.entry.evidencePerParticipation;
    return {
      tiers: competition.config.scoring.tiers.map(({ key, label }) => ({ key, label })),
      evidencePerParticipation: { min, max },
    };
  },
});
