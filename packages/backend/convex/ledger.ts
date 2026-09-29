import { TableAggregate } from "@convex-dev/aggregate";
import { splitAward } from "@urban-legends/domain";
import type { WithoutSystemFields } from "convex/server";
import { v } from "convex/values";

import { components, internal } from "./_generated/api";
import type { DataModel, Doc, Id } from "./_generated/dataModel";
import { internalMutation, type MutationCtx } from "./_generated/server";

// The ledger's writers, and the only module that inserts a ledger row
// (testing/ledgerWriters.test.ts scans for any other). Every write goes through
// `insertRow`, which updates the Standings aggregate in the same transaction,
// so the aggregate never needs Triggers to stay in sync
// (docs/storage-schema.md §Aggregates). These are plain functions over a
// MutationCtx, called from the approval, rejection and adjustment mutations.
// Broken invariants throw plain Errors: they are bugs in the caller, not
// Refusals.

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
export type EntryBasis = Extract<Doc<"ledger">["basis"], { shareIndex: number }>;

// What reverseSource and isLiveSource act on: an Entry's award, a
// MissionClaim's award, or one Adjustment row.
export type LedgerSource =
  | { kind: "entry"; entryId: Id<"entries"> }
  | { kind: "missionClaim"; missionClaimId: Id<"missionClaims"> }
  | { kind: "adjustment"; ledgerId: Id<"ledger"> };

type Author = { createdBy: Id<"users"> };

async function insertRow(ctx: MutationCtx, row: WithoutSystemFields<Doc<"ledger">>) {
  if (!Number.isInteger(row.amount) || row.amount === 0) {
    throw new Error(`a ledger amount must be a non-zero integer, not ${row.amount}`);
  }
  const id = await ctx.db.insert("ledger", row);
  const doc = (await ctx.db.get("ledger", id))!;
  await ledgerAggregate.insert(ctx, doc);

  return doc;
}

function reversalsOf(ctx: MutationCtx, ledgerId: Id<"ledger">) {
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
