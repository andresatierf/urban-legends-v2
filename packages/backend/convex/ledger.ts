import { TableAggregate } from "@convex-dev/aggregate";
import {
  ADJUSTMENT_AMOUNT_MAX,
  ADJUSTMENT_REASON_MAX,
  findTier,
  splitAward,
} from "@urban-legends/domain";
import type { WithoutSystemFields } from "convex/server";
import { v } from "convex/values";

import { components, internal } from "./_generated/api";
import type { DataModel, Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { require } from "./authority";
import { internalMutation, type MaybeEvent, mutation, query } from "./functions";
import { visibleTeam } from "./visibleTeam";
import { notify } from "./notifications";
import { refuse } from "./refusals";
import { liveRoster } from "./teams";
import { requireUser, userIdentity } from "./users";

// The ledger's writers, and the only module that inserts a ledger row
// (testing/ledgerWriters.test.ts scans for any other). Every write goes through
// `insertRow`, which updates the Standings aggregate in the same transaction,
// so the aggregate never needs Triggers to stay in sync
// (docs/storage-schema.md §Aggregates). These are plain functions over a
// MutationCtx, called from the approval, rejection and adjustment mutations.
// Broken invariants throw plain Errors: they are bugs in the caller, not
// Refusals.
//
// The module also holds the Adjustment endpoints, a manager's hand-posted
// points and their Reversals, which refuse like any other mutation, and the
// Ledger reads for a Team and a Competition.

// One tree per Competition. A Team total is the prefix `[teamId]`, a User's
// total within it `[teamId, userId]`, and the Team-level rows `[teamId, ""]`.
// Always written synchronously: the batch worker an asynchronous write needs is
// not registered in the tests.
export const ledgerAggregate = new TableAggregate<{
  Namespace: Id<"competitions">;
  Key: [Id<"teams">, string];
  DataModel: DataModel;
  TableName: "ledger";
}>(components.aggregate, {
  namespace: (row) => row.competitionId,
  sortKey: (row) => [row.teamId, row.userId ?? ""],
  sumValue: (row) => row.amount,
});

// The Entry `basis` shape; awardEntry adds `shareIndex` per row.
type EntryBasis = Extract<Doc<"ledger">["basis"], { shareIndex: number }>;

// What reverseSource and isLiveSource act on: an Entry's award, a
// MissionClaim's award, or one Adjustment row.
type LedgerSource =
  | { kind: "entry"; entryId: Id<"entries"> }
  | { kind: "missionClaim"; missionClaimId: Id<"missionClaims"> }
  | { kind: "adjustment"; ledgerId: Id<"ledger"> };

type Author = { createdBy: Id<"users"> };

async function insertRow(ctx: MutationCtx & MaybeEvent, row: WithoutSystemFields<Doc<"ledger">>) {
  if (!Number.isInteger(row.amount) || row.amount === 0) {
    throw new Error(`a ledger amount must be a non-zero integer, not ${row.amount}`);
  }
  const id = await ctx.db.insert("ledger", row);
  const doc = (await ctx.db.get("ledger", id))!;
  await ledgerAggregate.insert(ctx, doc);
  ctx.event?.add({ ledger_rows_written: 1, net_points: row.amount });

  return doc;
}

function reversalsOf(ctx: QueryCtx, ledgerId: Id<"ledger">) {
  return ctx.db
    .query("ledger")
    .withIndex("by_reversal_of", (q) => q.eq("reversalOf", ledgerId))
    .collect();
}

// Every row of the source, originals and Reversals alike: a Reversal copies
// `source`, so the Entry and MissionClaim indexes return both.
async function rowsOfSource(ctx: MutationCtx, source: LedgerSource) {
  switch (source.kind) {
    case "entry":
      return ctx.db
        .query("ledger")
        .withIndex("by_entry", (q) => q.eq("source.entryId", source.entryId))
        .collect();
    case "missionClaim":
      return ctx.db
        .query("ledger")
        .withIndex("by_mission_claim", (q) => q.eq("source.missionClaimId", source.missionClaimId))
        .collect();
    case "adjustment": {
      const row = await ctx.db.get("ledger", source.ledgerId);
      if (row === null || row.source.kind !== "adjustment" || row.reversalOf !== undefined) {
        throw new Error(`ledger row ${source.ledgerId} is not an Adjustment`);
      }
      return [row, ...(await reversalsOf(ctx, row._id))];
    }
  }
}

/** Whether the source's award stands: its rows sum to non-zero. */
export async function isLiveSource(ctx: MutationCtx, source: LedgerSource) {
  return (await rowsOfSource(ctx, source)).reduce((total, row) => total + row.amount, 0) !== 0;
}

/**
 * Awards an approved Entry's `points`, one row per non-zero share of the split
 * across `recipients` in roster order. Throws while an earlier award stands.
 */
export async function awardEntry(
  ctx: MutationCtx,
  {
    entry,
    points,
    basis,
    recipients,
    createdBy,
  }: {
    entry: Doc<"entries">;
    points: number;
    basis: Omit<EntryBasis, "shareIndex">;
    recipients: { userId: Id<"users">; participationId: Id<"participations"> }[];
  } & Author,
): Promise<Doc<"ledger">[]> {
  if (await isLiveSource(ctx, { kind: "entry", entryId: entry._id })) {
    throw new Error(`Entry ${entry._id} already has a live award`);
  }
  if (points === 0) return [];

  const rows: Doc<"ledger">[] = [];
  // `shareIndex` is the place in the split, so it skips past zero shares.
  for (const [shareIndex, amount] of splitAward(points, recipients.length).entries()) {
    if (amount === 0) continue;
    const { userId, participationId } = recipients[shareIndex]!;
    rows.push(
      await insertRow(ctx, {
        competitionId: entry.competitionId,
        teamId: entry.teamId,
        userId,
        amount,
        source: { kind: "entry", entryId: entry._id, participationId },
        basis: { ...basis, shareIndex },
        occurredAt: entry.occurredAt,
        createdBy,
      }),
    );
  }

  return rows;
}

/**
 * Awards an approved MissionClaim's `points` as one Team-level row. Throws while
 * an earlier award stands.
 */
export async function awardMissionClaim(
  ctx: MutationCtx,
  { claim, points, createdBy }: { claim: Doc<"missionClaims">; points: number } & Author,
): Promise<Doc<"ledger">[]> {
  if (await isLiveSource(ctx, { kind: "missionClaim", missionClaimId: claim._id })) {
    throw new Error(`MissionClaim ${claim._id} already has a live award`);
  }
  if (points === 0) return [];

  return [
    await insertRow(ctx, {
      competitionId: claim.competitionId,
      teamId: claim.teamId,
      amount: points,
      source: { kind: "missionClaim", missionClaimId: claim._id },
      basis: { missionPoints: points },
      occurredAt: Date.now(),
      createdBy,
    }),
  ];
}

/**
 * Writes one Adjustment row, Team-wide or targeted at `userId`. Only the amount
 * is checked; who may adjust, and the Competition's state, are the caller's.
 */
export function writeAdjustment(
  ctx: MutationCtx,
  {
    competitionId,
    teamId,
    userId,
    amount,
    reason,
    createdBy,
  }: {
    competitionId: Id<"competitions">;
    teamId: Id<"teams">;
    userId?: Id<"users">;
    amount: number;
    reason: string;
  } & Author,
): Promise<Doc<"ledger">> {
  return insertRow(ctx, {
    competitionId,
    teamId,
    ...(userId === undefined ? {} : { userId }),
    amount,
    source: { kind: "adjustment", reason },
    basis: {},
    occurredAt: Date.now(),
    createdBy,
  });
}

/**
 * Appends one Reversal per original row of the source not yet reversed, and
 * returns them; `[]` when nothing was live. A Reversal copies the row and
 * negates its amount, carrying `reason` and `createdBy` of its own.
 */
export async function reverseSource(
  ctx: MutationCtx,
  source: LedgerSource,
  { reason, createdBy }: { reason: string } & Author,
): Promise<Doc<"ledger">[]> {
  const written: Doc<"ledger">[] = [];
  for (const row of await rowsOfSource(ctx, source)) {
    if (row.reversalOf !== undefined) continue;
    if ((await reversalsOf(ctx, row._id)).length > 0) continue;

    written.push(
      await insertRow(ctx, {
        competitionId: row.competitionId,
        teamId: row.teamId,
        ...(row.userId === undefined ? {} : { userId: row.userId }),
        amount: -row.amount,
        source: row.source,
        basis: row.basis,
        reversalOf: row._id,
        reason,
        occurredAt: row.occurredAt,
        createdBy,
      }),
    );
    if ((await reversalsOf(ctx, row._id)).length > 1) {
      throw new Error(`ledger row ${row._id} was reversed twice`);
    }
  }

  return written;
}

// ── Adjustments ───────────────────────────────────────────────────────────────

// The trimmed reason, unless it is blank or too long. Rejecting an Entry checks
// its reason by the same rule.
export function validatedReason(rawReason: string): string {
  const reason = rawReason.trim();
  if (reason === "" || reason.length > ADJUSTMENT_REASON_MAX) refuse("invalidReason");
  return reason;
}

async function refuseIfEnded(ctx: QueryCtx, competitionId: Id<"competitions">) {
  if ((await ctx.db.get("competitions", competitionId))?.status === "ended") {
    refuse("competitionEnded");
  }
}

// The words shown beside a row. A Reversal copies the original's `source`, so
// its own `reason` comes first; only an original Adjustment reads `source`.
function reasonOf(row: Doc<"ledger">): string | undefined {
  if (row.reversalOf !== undefined) return row.reason;
  return row.source.kind === "adjustment" ? row.source.reason : undefined;
}

// Tells an Adjustment's audience about the row, an original or its Reversal:
// its User, or the Team's live roster when it is Team-wide.
async function notifyAdjustment(ctx: MutationCtx, actorId: Id<"users">, row: Doc<"ledger">) {
  const recipients =
    row.userId !== undefined
      ? [row.userId]
      : (await liveRoster(ctx.db, row.teamId)).map((member) => member.userId);
  await notify(ctx, {
    competitionId: row.competitionId,
    actorId,
    recipients,
    event: {
      kind: "adjustmentPosted",
      ledgerId: row._id,
      teamId: row.teamId,
      amount: row.amount,
      reason: reasonOf(row)!,
      reversal: row.reversalOf !== undefined,
    },
  });
}

/**
 * Posts an Adjustment as `actorId`, who has passed `manageCompetition` on the
 * Team's Competition, and notifies its audience. The `postAdjustment` mutation
 * and devTools:seed both go through here.
 */
export async function postAdjustmentAs(
  ctx: MutationCtx,
  actorId: Id<"users">,
  {
    team,
    userId,
    amount,
    reason: rawReason,
  }: { team: Doc<"teams">; userId?: Id<"users">; amount: number; reason: string },
): Promise<Id<"ledger">> {
  if (team.deletedAt !== undefined) refuse("notFound");
  await refuseIfEnded(ctx, team.competitionId);
  if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > ADJUSTMENT_AMOUNT_MAX) {
    refuse("invalidAmount");
  }
  const reason = validatedReason(rawReason);
  // Any stint counts, live or ended: points may land on someone who has left.
  if (userId !== undefined) {
    const stint = await ctx.db
      .query("teamMembers")
      .withIndex("by_team_and_user", (q) => q.eq("teamId", team._id).eq("userId", userId))
      .first();
    if (stint === null) refuse("notOnTeam");
  }

  const row = await writeAdjustment(ctx, {
    competitionId: team.competitionId,
    teamId: team._id,
    ...(userId !== undefined && { userId }),
    amount,
    reason,
    createdBy: actorId,
  });
  await notifyAdjustment(ctx, actorId, row);
  return row._id;
}

/**
 * Reverses one Adjustment as `actorId`, who has passed `manageCompetition` on
 * its Competition, and notifies the Adjustment's audience. Allowed on a
 * soft-deleted Team's Adjustment. Entry and MissionClaim rows are reversed only
 * by rejection, so they are `notFound` here.
 */
export async function reverseAdjustmentAs(
  ctx: MutationCtx,
  actorId: Id<"users">,
  { row, reason: rawReason }: { row: Doc<"ledger">; reason: string },
): Promise<Id<"ledger">> {
  if (row.source.kind !== "adjustment" || row.reversalOf !== undefined) refuse("notFound");
  await refuseIfEnded(ctx, row.competitionId);
  const reason = validatedReason(rawReason);
  if ((await reversalsOf(ctx, row._id)).length > 0) refuse("alreadyReversed");

  const [reversal] = await reverseSource(
    ctx,
    { kind: "adjustment", ledgerId: row._id },
    { reason, createdBy: actorId },
  );
  await notifyAdjustment(ctx, actorId, reversal!);
  return reversal!._id;
}

// A Competition manager (or an Admin) posts points to a Team, or to one User
// who has been on it, until the Competition ends.
export const postAdjustment = mutation({
  args: {
    teamId: v.id("teams"),
    userId: v.optional(v.id("users")),
    amount: v.number(),
    reason: v.string(),
  },
  handler: async (ctx, { teamId, ...adjustment }): Promise<Id<"ledger">> => {
    ctx.event.set({
      team_id: teamId,
      adjustment_scope: adjustment.userId === undefined ? "team" : "user",
    });
    const team = await ctx.db.get("teams", teamId);
    if (team === null) return refuse("notFound");
    const actor = await require(ctx, "manageCompetition", { competitionId: team.competitionId });
    const ledgerId = await postAdjustmentAs(ctx, actor._id, { team, ...adjustment });
    ctx.event.set({ ledger_id: ledgerId });
    return ledgerId;
  },
});

// Undoes one Adjustment with a Reversal carrying the manager's own reason.
export const reverseAdjustment = mutation({
  args: { ledgerId: v.id("ledger"), reason: v.string() },
  handler: async (ctx, { ledgerId, reason }): Promise<Id<"ledger">> => {
    ctx.event.set({ reversal_of: ledgerId });
    const row = await ctx.db.get("ledger", ledgerId);
    if (row === null) return refuse("notFound");
    ctx.event.set({ team_id: row.teamId });
    const actor = await require(ctx, "manageCompetition", { competitionId: row.competitionId });
    const reversalId = await reverseAdjustmentAs(ctx, actor._id, { row, reason });
    ctx.event.set({ ledger_id: reversalId });
    return reversalId;
  },
});

// ── Ledger reads ──────────────────────────────────────────────────────────────

export const LEDGER_LIST_MAX = 100;

// One ledger row as the Ledger screens show it. `label` and `href` name the
// Entry or MissionClaim behind the row.
type LedgerRowView = {
  ledgerId: Id<"ledger">;
  /** When the row was written, which the Ledger groups by day. */
  postedAt: number;
  occurredAt: number;
  sourceKind: Doc<"ledger">["source"]["kind"];
  amount: number;
  user?: ReturnType<typeof userIdentity>;
  reason?: string;
  reversal: boolean;
  reversed: boolean;
  /** The Reversal that undid this row, which the row links to. */
  reversedBy?: Id<"ledger">;
  label?: string;
  href?: string;
};

type CompetitionLedgerRowView = LedgerRowView & { team: { teamId: Id<"teams">; name: string } };

// What a row names, as a Competition-relative path each client maps to its own
// route. An Entry row: the Entry's Tier label, read by key from the current
// Configuration (the `tierInUse` guard keeps the key present). A MissionClaim
// row: the Mission's current title and the claim under its Mission.
async function sourceTarget(
  ctx: QueryCtx,
  row: Doc<"ledger">,
): Promise<Pick<LedgerRowView, "label" | "href">> {
  switch (row.source.kind) {
    case "entry": {
      const entry = (await ctx.db.get("entries", row.source.entryId))!;
      const competition = (await ctx.db.get("competitions", row.competitionId))!;
      return {
        label: findTier(competition.config, entry.tier)?.label ?? entry.tier,
        href: `entries/${entry._id}`,
      };
    }
    case "missionClaim": {
      const claim = (await ctx.db.get("missionClaims", row.source.missionClaimId))!;
      const mission = (await ctx.db.get("missions", claim.missionId))!;
      return { label: mission.title, href: `missions/${mission._id}/claims/${claim._id}` };
    }
    case "adjustment":
      return {};
  }
}

export async function ledgerRowView(ctx: QueryCtx, row: Doc<"ledger">): Promise<LedgerRowView> {
  const reason = reasonOf(row);
  const reversedBy = (await reversalsOf(ctx, row._id))[0]?._id;
  return {
    ...(await sourceTarget(ctx, row)),
    ledgerId: row._id,
    postedAt: row._creationTime,
    occurredAt: row.occurredAt,
    sourceKind: row.source.kind,
    amount: row.amount,
    ...(row.userId !== undefined && { user: userIdentity(await ctx.db.get("users", row.userId)) }),
    ...(reason !== undefined && { reason }),
    reversal: row.reversalOf !== undefined,
    reversed: reversedBy !== undefined,
    ...(reversedBy !== undefined && { reversedBy }),
  };
}

function clampedLimit(limit: number) {
  return Math.min(Math.max(Math.floor(limit), 1), LEDGER_LIST_MAX);
}

// A Team's rows, newest first by insertion; one row past the limit is read to
// learn whether more remain. Any signed-in User may read a Team they can see: a
// draft's Team needs `viewDraft`, a soft-deleted one `manageCompetition`.
export const listForTeam = query({
  args: { teamId: v.id("teams"), limit: v.number() },
  handler: async (ctx, { teamId, limit }): Promise<{ rows: LedgerRowView[]; hasMore: boolean }> => {
    await requireUser(ctx);
    const { competition } = await visibleTeam(ctx, teamId);

    const clamped = clampedLimit(limit);
    const rows = await ctx.db
      .query("ledger")
      .withIndex("by_competition_and_team", (q) =>
        q.eq("competitionId", competition._id).eq("teamId", teamId),
      )
      .order("desc")
      .take(clamped + 1);
    return {
      rows: await Promise.all(rows.slice(0, clamped).map((row) => ledgerRowView(ctx, row))),
      hasMore: rows.length > clamped,
    };
  },
});

// A Competition's rows for its manager, newest first across Teams, optionally
// one Team's or one source kind's. The index sorts by Team before
// `_creationTime`, so the rows are collected and sorted here: fine at MVP scale
// (thousands of rows), but past ~16k rows this read passes Convex's per-query
// limits and wants an index that leads with the time.
export const listForCompetition = query({
  args: {
    competitionId: v.id("competitions"),
    limit: v.number(),
    teamId: v.optional(v.id("teams")),
    sourceKind: v.optional(
      v.union(
        v.literal("entry"),
        v.literal("missionClaim"),
        v.literal("adjustment"),
        // Every Reversal, whatever it reverses.
        v.literal("reversal"),
      ),
    ),
  },
  handler: async (
    ctx,
    { competitionId, limit, teamId, sourceKind },
  ): Promise<{ rows: CompetitionLedgerRowView[]; hasMore: boolean }> => {
    await require(ctx, "manageCompetition", { competitionId });

    const clamped = clampedLimit(limit);
    const rows = (
      await ctx.db
        .query("ledger")
        .withIndex("by_competition_and_team", (q) =>
          teamId === undefined
            ? q.eq("competitionId", competitionId)
            : q.eq("competitionId", competitionId).eq("teamId", teamId),
        )
        .collect()
    )
      .filter((row) =>
        sourceKind === "reversal"
          ? row.reversalOf !== undefined
          : sourceKind === undefined || row.source.kind === sourceKind,
      )
      .sort((a, b) => b._creationTime - a._creationTime);
    return {
      rows: await Promise.all(
        rows.slice(0, clamped).map(async (row) => ({
          ...(await ledgerRowView(ctx, row)),
          // Teams are soft-deleted, never removed, so every row's Team exists.
          team: { teamId: row.teamId, name: (await ctx.db.get("teams", row.teamId))!.name },
        })),
      ),
      hasMore: rows.length > clamped,
    };
  },
});

// The Users an Adjustment on a Team may name: everyone with a stint on it, live
// or ended, as `postAdjustment`'s `notOnTeam` check allows. For its managers.
// The session is checked before the Team is read, and the permission before
// its deletion, so neither a signed-out caller nor a non-manager learns which
// Teams exist; a deleted Team is notFound to its managers, as it is to
// `postAdjustment`.
export const adjustmentTargets = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    await requireUser(ctx);
    const team = await ctx.db.get("teams", teamId);
    if (team === null) return refuse("notFound");
    await require(ctx, "manageCompetition", { competitionId: team.competitionId });
    if (team.deletedAt !== undefined) return refuse("notFound");

    const stints = await ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect();
    const userIds = [...new Set(stints.map((stint) => stint.userId))];
    return Promise.all(
      userIds.map(async (userId) => ({
        userId,
        user: userIdentity(await ctx.db.get("users", userId)),
      })),
    );
  },
});

// ── Aggregate repair ──────────────────────────────────────────────────────────

export const REBUILD_PAGE_SIZE = 100;

// Repairs one Competition's aggregate from its ledger rows: clears the
// namespace on the first page, then re-inserts a page per run. A row written
// live between pages is already in the tree when its page comes round, so the
// rebuild inserts only what is missing.
export const rebuildAggregate = internalMutation({
  args: { competitionId: v.id("competitions"), cursor: v.optional(v.string()) },
  handler: async (ctx, { competitionId, cursor }): Promise<void> => {
    if (cursor === undefined) await ledgerAggregate.clear(ctx, { namespace: competitionId });

    const { page, isDone, continueCursor } = await ctx.db
      .query("ledger")
      .withIndex("by_competition_and_team", (q) => q.eq("competitionId", competitionId))
      .paginate({ cursor: cursor ?? null, numItems: REBUILD_PAGE_SIZE });
    for (const row of page) await ledgerAggregate.insertIfDoesNotExist(ctx, row);

    if (!isDone) {
      await ctx.scheduler.runAfter(0, internal.ledger.rebuildAggregate, {
        competitionId,
        cursor: continueCursor,
      });
    }
  },
});
