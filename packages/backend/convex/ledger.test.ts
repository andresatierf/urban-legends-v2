import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import {
  awardEntry,
  awardMissionClaim,
  isLiveSource,
  ledgerAggregate,
  REBUILD_PAGE_SIZE,
  reverseSource,
  writeAdjustment,
} from "./ledger";
import { PRESETS } from "./presets";

// Vite provides `import.meta.glob`; typing it here keeps the Convex tsconfig
// untouched.
declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

// convex-test's default module glob is relative to its own dist directory, which
// does not resolve under Bun's package store, so hand it this directory instead.
const modules = import.meta.glob("./**/*.*s");

// MissionClaim and Adjustment rows stamp `Date.now()`, and the rebuild schedules
// its next page: both run on faked timers.
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

// Everything but the `shareIndex` awardEntry adds per row.
const BASIS = {
  configVersion: 1,
  tierKey: "t1",
  tierPoints: 100,
  groupQualified: true,
  fulfilledCount: 3,
  teamSize: 3,
};

type Recipient = { userId: Id<"users">; participationId: Id<"participations"> };

// Seed helpers stay in this file: a non-test module under convex/ would be
// bundled by Convex.
function seedUser(t: TestBackend, clerkUserId: string) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000 }),
  );
}

async function seedCompetition(t: TestBackend, createdBy: Id<"users">, name: string) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name,
      description: "The annual run.",
      status: "active",
      startsAt: 1_700_000_000_000,
      endsAt: 1_700_600_000_000,
      registrationOpensAt: 1_699_000_000_000,
      registrationClosesAt: 1_699_900_000_000,
      config: PRESETS["2026"].config,
      configVersion: 1,
      createdBy,
      updatedAt: 1000,
    }),
  );
}

function seedTeam(t: TestBackend, competitionId: Id<"competitions">, createdBy: Id<"users">, name: string) {
  return t.run((ctx) =>
    ctx.db.insert("teams", { competitionId, name, joinPolicy: "open", createdBy, updatedAt: 1000 }),
  );
}

// One reviewer, two Teams of one Competition: three members on A, two on B.
async function seedWorld(t: TestBackend) {
  const reviewerId = await seedUser(t, "user_reviewer");
  const competitionId = await seedCompetition(t, reviewerId, "Urban Legends");
  const teamA = await seedTeam(t, competitionId, reviewerId, "Night Owls");
  const teamB = await seedTeam(t, competitionId, reviewerId, "Early Birds");
  const a = [await seedUser(t, "user_a1"), await seedUser(t, "user_a2"), await seedUser(t, "user_a3")];
  const b = [await seedUser(t, "user_b1"), await seedUser(t, "user_b2")];

  return { reviewerId, competitionId, teamA, teamB, a, b };
}

// An approved Entry and one Participation per roster member, inserted in roster
// order, so each recipient sits at its roster index.
function seedEntry(t: TestBackend, teamId: Id<"teams">, roster: Id<"users">[]) {
  return t.run(async (ctx) => {
    const team = (await ctx.db.get("teams", teamId))!;
    const entryId = await ctx.db.insert("entries", {
      teamId,
      competitionId: team.competitionId,
      tier: "t1",
      occurredAt: 1_700_100_000_000,
      status: "approved",
      createdBy: roster[0]!,
      updatedAt: 1000,
    });
    const recipients: Recipient[] = [];
    for (const userId of roster) {
      const participationId = await ctx.db.insert("participations", {
        entryId,
        userId,
        teamId,
        competitionId: team.competitionId,
        fulfilledAt: 1_700_100_000_000,
        createdBy: roster[0]!,
        updatedAt: 1000,
      });
      recipients.push({ userId, participationId });
    }

    return { entry: (await ctx.db.get("entries", entryId))!, recipients };
  });
}

function seedClaim(t: TestBackend, teamId: Id<"teams">, createdBy: Id<"users">) {
  return t.run(async (ctx) => {
    const team = (await ctx.db.get("teams", teamId))!;
    const missionId = await ctx.db.insert("missions", {
      competitionId: team.competitionId,
      title: "Climb every stair",
      description: "Whole Team in frame.",
      startsAt: 1_700_000_000_000,
      endsAt: 1_700_600_000_000,
      points: 50,
      maxCompletionsPerTeam: 1,
      status: "open",
      createdBy,
      updatedAt: 1000,
    });
    const claimId = await ctx.db.insert("missionClaims", {
      missionId,
      teamId,
      competitionId: team.competitionId,
      initiator: "team",
      status: "approved",
      linkedEntryIds: [],
      createdBy,
      updatedAt: 1000,
    });

    return (await ctx.db.get("missionClaims", claimId))!;
  });
}

function ledgerRows(t: TestBackend) {
  return t.run((ctx) => ctx.db.query("ledger").collect());
}

// Rejects with a plain Error, which is what a broken invariant throws; a
// ConvexError would be a Refusal meant for the caller.
async function plainError(promise: Promise<unknown>) {
  const error = await promise.then(
    () => undefined,
    (thrown: unknown) => thrown,
  );
  expect(error).toBeInstanceOf(Error);
  expect(error).not.toBeInstanceOf(ConvexError);
}

// Every total Standings will read, keyed `team`, `team/user` and `team/` (the
// Team-level rows), summed by hand from the rows themselves.
function handTotals(rows: Doc<"ledger">[]) {
  const totals: Record<string, number> = {};
  const add = (key: string, amount: number) => {
    totals[key] = (totals[key] ?? 0) + amount;
  };
  for (const row of rows) {
    add(row.teamId, row.amount);
    add(`${row.teamId}/${row.userId ?? ""}`, row.amount);
  }
  return totals;
}

// The same keys, read from the aggregate by prefix.
function aggregateTotals(t: TestBackend, competitionId: Id<"competitions">, keys: string[]) {
  return t.run(async (ctx) => {
    const totals: Record<string, number> = {};
    for (const key of keys) {
      const [teamId, userId] = key.split("/") as [Id<"teams">, string | undefined];
      totals[key] = await ledgerAggregate.sum(ctx, {
        namespace: competitionId,
        bounds: { prefix: userId === undefined ? [teamId] : [teamId, userId] },
      });
    }
    return totals;
  });
}

async function expectAggregateMatchesLedger(t: TestBackend, competitionId: Id<"competitions">) {
  const rows = (await ledgerRows(t)).filter((row) => row.competitionId === competitionId);
  const expected = handTotals(rows);
  expect(await aggregateTotals(t, competitionId, Object.keys(expected))).toEqual(expected);
  return expected;
}

// Entry awards on both Teams, a Mission award, a Team-wide and a User-targeted
// Adjustment, and one reversal.
async function writeMix(t: TestBackend, world: Awaited<ReturnType<typeof seedWorld>>) {
  const entryA = await seedEntry(t, world.teamA, world.a);
  const entryB = await seedEntry(t, world.teamB, world.b);
  const claim = await seedClaim(t, world.teamA, world.a[0]!);
  const createdBy = world.reviewerId;

  await t.run(async (ctx) => {
    await awardEntry(ctx, { ...entryA, points: 100, basis: BASIS, createdBy });
    await awardEntry(ctx, { ...entryB, points: 25, basis: BASIS, createdBy });
    await awardMissionClaim(ctx, { claim, points: 50, createdBy });
    await writeAdjustment(ctx, {
      competitionId: world.competitionId,
      teamId: world.teamA,
      amount: -5,
      reason: "Duplicate entry.",
      createdBy,
    });
    await writeAdjustment(ctx, {
      competitionId: world.competitionId,
      teamId: world.teamB,
      userId: world.b[1]!,
      amount: 3,
      reason: "Bonus for the photos.",
      createdBy,
    });
    await reverseSource(
      ctx,
      { kind: "entry", entryId: entryB.entry._id },
      { reason: "Rejected on appeal.", createdBy },
    );
  });
}

describe("awardEntry", () => {
  test("splits the points into one row per recipient, in roster order", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    const { entry, recipients } = await seedEntry(t, world.teamA, world.a);

    const written = await t.run((ctx) =>
      awardEntry(ctx, { entry, points: 100, basis: BASIS, recipients, createdBy: world.reviewerId }),
    );

    expect(written).toEqual(await ledgerRows(t));
    expect(written.map((row) => row.amount)).toEqual([34, 33, 33]);
    written.forEach((row, index) => {
      const recipient = recipients[index]!;
      expect(row).toMatchObject({
        competitionId: world.competitionId,
        teamId: world.teamA,
        userId: recipient.userId,
        source: { kind: "entry", entryId: entry._id, participationId: recipient.participationId },
        basis: { ...BASIS, shareIndex: index },
        occurredAt: entry.occurredAt,
        createdBy: world.reviewerId,
      });
      expect(row.basis).toEqual({ ...BASIS, shareIndex: index });
    });
  });

  test("writes no row for a zero share", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    const { entry, recipients } = await seedEntry(t, world.teamA, world.a);

    const written = await t.run((ctx) =>
      awardEntry(ctx, { entry, points: 1, basis: BASIS, recipients, createdBy: world.reviewerId }),
    );

    expect(await ledgerRows(t)).toEqual(written);
    expect(written).toHaveLength(1);
    expect(written[0]).toMatchObject({
      amount: 1,
      userId: recipients[0]!.userId,
      basis: { shareIndex: 0 },
    });
  });
});

test("a 0-point Entry or MissionClaim award writes nothing", async () => {
  const t = testConvex(modules);
  const world = await seedWorld(t);
  const { entry, recipients } = await seedEntry(t, world.teamA, world.a);
  const claim = await seedClaim(t, world.teamA, world.a[0]!);

  const written = await t.run(async (ctx) => [
    await awardEntry(ctx, { entry, points: 0, basis: BASIS, recipients, createdBy: world.reviewerId }),
    await awardMissionClaim(ctx, { claim, points: 0, createdBy: world.reviewerId }),
  ]);

  expect(written).toEqual([[], []]);
  expect(await ledgerRows(t)).toEqual([]);
});

test("awardMissionClaim writes one Team-level row stamped with the write instant", async () => {
  const t = testConvex(modules);
  const world = await seedWorld(t);
  const claim = await seedClaim(t, world.teamB, world.b[0]!);
  vi.setSystemTime(1_700_200_000_000);

  const written = await t.run((ctx) =>
    awardMissionClaim(ctx, { claim, points: 50, createdBy: world.reviewerId }),
  );

  expect(await ledgerRows(t)).toEqual(written);
  expect(written).toHaveLength(1);
  const [row] = written;
  expect(row).not.toHaveProperty("userId");
  expect(row).toMatchObject({
    competitionId: world.competitionId,
    teamId: world.teamB,
    amount: 50,
    source: { kind: "missionClaim", missionClaimId: claim._id },
    basis: { missionPoints: 50 },
    occurredAt: 1_700_200_000_000,
    createdBy: world.reviewerId,
  });
  expect(row?.basis).toEqual({ missionPoints: 50 });
});

describe("refusals", () => {
  test("a second award on a source whose first award stands throws and writes nothing", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    const { entry, recipients } = await seedEntry(t, world.teamA, world.a);
    const claim = await seedClaim(t, world.teamA, world.a[0]!);
    const createdBy = world.reviewerId;
    await t.run(async (ctx) => {
      await awardEntry(ctx, { entry, points: 100, basis: BASIS, recipients, createdBy });
      await awardMissionClaim(ctx, { claim, points: 50, createdBy });
    });
    const before = await ledgerRows(t);

    await plainError(
      t.run((ctx) => awardEntry(ctx, { entry, points: 100, basis: BASIS, recipients, createdBy })),
    );
    await plainError(t.run((ctx) => awardMissionClaim(ctx, { claim, points: 50, createdBy })));

    expect(await ledgerRows(t)).toEqual(before);
  });

  test("a non-integer amount or a zero Adjustment throws", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    const { entry, recipients } = await seedEntry(t, world.teamA, world.a);
    const claim = await seedClaim(t, world.teamA, world.a[0]!);
    const createdBy = world.reviewerId;
    const adjustment = { competitionId: world.competitionId, teamId: world.teamA, reason: "Why.", createdBy };

    await plainError(t.run((ctx) => awardMissionClaim(ctx, { claim, points: 1.5, createdBy })));
    await plainError(
      t.run((ctx) => awardEntry(ctx, { entry, points: 1.5, basis: BASIS, recipients, createdBy })),
    );
    await plainError(t.run((ctx) => writeAdjustment(ctx, { ...adjustment, amount: 0 })));
    await plainError(t.run((ctx) => writeAdjustment(ctx, { ...adjustment, amount: 2.5 })));

    expect(await ledgerRows(t)).toEqual([]);
  });
});

describe("reverseSource", () => {
  test("a reversed Entry can be awarded again, and only one award is ever live", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    const { entry, recipients } = await seedEntry(t, world.teamA, world.a);
    const source = { kind: "entry", entryId: entry._id } as const;
    const createdBy = world.reviewerId;
    const award = { entry, points: 100, basis: BASIS, recipients, createdBy };

    const live = await t.run(async (ctx) => {
      const before = await isLiveSource(ctx, source);
      await awardEntry(ctx, award);
      const awarded = await isLiveSource(ctx, source);
      await reverseSource(ctx, source, { reason: "Rejected.", createdBy });
      const reversed = await isLiveSource(ctx, source);
      await awardEntry(ctx, award);
      const reawarded = await isLiveSource(ctx, source);
      return [before, awarded, reversed, reawarded];
    });

    expect(live).toEqual([false, true, false, true]);
    const rows = await ledgerRows(t);
    expect(rows).toHaveLength(9);
    expect(rows.reduce((total, row) => total + row.amount, 0)).toBe(100);
  });

  test("each Reversal copies the reversed row and negates its amount", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    const { entry, recipients } = await seedEntry(t, world.teamA, world.a);
    const claim = await seedClaim(t, world.teamA, world.a[0]!);
    const awardedBy = world.reviewerId;
    const reversedBy = world.a[1]!;
    const originals = await t.run(async (ctx) => [
      ...(await awardEntry(ctx, { entry, points: 100, basis: BASIS, recipients, createdBy: awardedBy })),
      ...(await awardMissionClaim(ctx, { claim, points: 50, createdBy: awardedBy })),
    ]);
    vi.setSystemTime(1_700_300_000_000);

    const written = await t.run(async (ctx) => [
      ...(await reverseSource(
        ctx,
        { kind: "entry", entryId: entry._id },
        { reason: "Blurry photos.", createdBy: reversedBy },
      )),
      ...(await reverseSource(
        ctx,
        { kind: "missionClaim", missionClaimId: claim._id },
        { reason: "Wrong staircase.", createdBy: reversedBy },
      )),
    ]);

    const stored = await ledgerRows(t);
    expect(written).toEqual(stored.filter((row) => row.reversalOf !== undefined));
    expect(written).toHaveLength(originals.length);
    written.forEach((reversal, index) => {
      const { _id, _creationTime, ...original } = originals[index]!;
      expect(reversal).toEqual({
        ...original,
        _id: reversal._id,
        _creationTime: reversal._creationTime,
        amount: -original.amount,
        reversalOf: _id,
        reason: index < recipients.length ? "Blurry photos." : "Wrong staircase.",
        createdBy: reversedBy,
      });
    });
    // The Team-level award's Reversal stays Team-level.
    expect(written.at(-1)).not.toHaveProperty("userId");
  });

  test("a source is reversed at most once", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    const { entry, recipients } = await seedEntry(t, world.teamA, world.a);
    const source = { kind: "entry", entryId: entry._id } as const;
    const createdBy = world.reviewerId;
    await t.run(async (ctx) => {
      await awardEntry(ctx, { entry, points: 100, basis: BASIS, recipients, createdBy });
      await reverseSource(ctx, source, { reason: "Rejected.", createdBy });
    });
    const before = await ledgerRows(t);

    expect(await t.run((ctx) => reverseSource(ctx, source, { reason: "Again.", createdBy }))).toEqual([]);
    expect(await ledgerRows(t)).toEqual(before);
  });

  test("reverses an Adjustment, and refuses a ledgerId that is not one", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    const { entry, recipients } = await seedEntry(t, world.teamA, world.a);
    const createdBy = world.reviewerId;
    const reason = { reason: "Wrong Team.", createdBy };
    const { awardId, adjustmentId, missingId } = await t.run(async (ctx) => {
      const [award] = await awardEntry(ctx, { entry, points: 100, basis: BASIS, recipients, createdBy });
      const adjustment = await writeAdjustment(ctx, {
        competitionId: world.competitionId,
        teamId: world.teamA,
        amount: -5,
        reason: "Duplicate entry.",
        createdBy,
      });
      // Tests are outside the writer scan: a raw row, deleted, is an id that
      // names nothing.
      const { _id, _creationTime, ...payload } = adjustment;
      const missingId = await ctx.db.insert("ledger", payload);
      await ctx.db.delete(missingId);
      return { awardId: award!._id, adjustmentId: adjustment._id, missingId };
    });

    const [reversal] = await t.run((ctx) =>
      reverseSource(ctx, { kind: "adjustment", ledgerId: adjustmentId }, reason),
    );
    expect(reversal).toMatchObject({ amount: 5, reversalOf: adjustmentId });
    const before = await ledgerRows(t);

    for (const ledgerId of [awardId, reversal!._id, missingId]) {
      await plainError(t.run((ctx) => reverseSource(ctx, { kind: "adjustment", ledgerId }, reason)));
    }
    expect(await ledgerRows(t)).toEqual(before);
  });
});

describe("the aggregate", () => {
  test("sums every Team, User and Team-level total the ledger holds", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    await writeMix(t, world);

    const totals = await expectAggregateMatchesLedger(t, world.competitionId);

    expect(totals).toMatchObject({
      // 34 + 33 + 33 + 50 - 5.
      [world.teamA]: 145,
      [`${world.teamA}/`]: 45,
      [`${world.teamA}/${world.a[0]}`]: 34,
      // 13 + 12 reversed, plus the User-targeted 3.
      [world.teamB]: 3,
      [`${world.teamB}/${world.b[1]}`]: 3,
      [`${world.teamB}/${world.b[0]}`]: 0,
    });
  });

  test("rebuildAggregate pages through the Competition and restores its totals", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    await writeMix(t, world);
    // Enough single-point Adjustments that the rows span a second page.
    await t.run(async (ctx) => {
      for (let i = 0; i < REBUILD_PAGE_SIZE; i++) {
        await writeAdjustment(ctx, {
          competitionId: world.competitionId,
          teamId: world.teamA,
          userId: world.a[2]!,
          amount: 1,
          reason: `Bonus ${i}.`,
          createdBy: world.reviewerId,
        });
      }
    });
    // Another Competition's namespace, which no rebuild of the first may touch.
    const otherCompetitionId = await seedCompetition(t, world.reviewerId, "Another run");
    const otherTeamId = await seedTeam(t, otherCompetitionId, world.reviewerId, "Strangers");
    await t.run((ctx) =>
      writeAdjustment(ctx, {
        competitionId: otherCompetitionId,
        teamId: otherTeamId,
        amount: 7,
        reason: "Elsewhere.",
        createdBy: world.reviewerId,
      }),
    );
    expect((await ledgerRows(t)).length).toBeGreaterThan(REBUILD_PAGE_SIZE + 1);
    const totals = await expectAggregateMatchesLedger(t, world.competitionId);
    const otherTotals = await expectAggregateMatchesLedger(t, otherCompetitionId);

    await t.mutation(internal.ledger.rebuildAggregate, { competitionId: world.competitionId });
    const scheduled = await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect());
    expect(scheduled.map((job) => job.name)).toEqual(["ledger:rebuildAggregate"]);
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(await expectAggregateMatchesLedger(t, world.competitionId)).toEqual(totals);
    expect(await expectAggregateMatchesLedger(t, otherCompetitionId)).toEqual(otherTotals);

    await t.run((ctx) => ledgerAggregate.clear(ctx, { namespace: world.competitionId }));
    expect(await aggregateTotals(t, world.competitionId, [world.teamA])).toEqual({ [world.teamA]: 0 });

    await t.mutation(internal.ledger.rebuildAggregate, { competitionId: world.competitionId });
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(await expectAggregateMatchesLedger(t, world.competitionId)).toEqual(totals);
    expect(await expectAggregateMatchesLedger(t, otherCompetitionId)).toEqual(otherTotals);
  });

  test("a row written between rebuild pages is counted once", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    await t.run(async (ctx) => {
      for (let i = 0; i < REBUILD_PAGE_SIZE + 1; i++) {
        await writeAdjustment(ctx, {
          competitionId: world.competitionId,
          teamId: world.teamA,
          amount: 1,
          reason: `Bonus ${i}.`,
          createdBy: world.reviewerId,
        });
      }
    });

    await t.mutation(internal.ledger.rebuildAggregate, { competitionId: world.competitionId });
    // One row per Team: whichever Team sorts later in the index, its row lands
    // past the first page, so the second page meets it again.
    await t.run(async (ctx) => {
      for (const teamId of [world.teamA, world.teamB]) {
        await writeAdjustment(ctx, {
          competitionId: world.competitionId,
          teamId,
          amount: 4,
          reason: "Mid-rebuild.",
          createdBy: world.reviewerId,
        });
      }
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    const totals = await expectAggregateMatchesLedger(t, world.competitionId);
    expect(totals).toMatchObject({ [world.teamA]: REBUILD_PAGE_SIZE + 5, [world.teamB]: 4 });
  });
});
