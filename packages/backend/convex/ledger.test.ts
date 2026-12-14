import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { api, internal } from "./_generated/api";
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
import { pushNotifications } from "./notifications";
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
// its next page: both run on faked timers. An Adjustment notifies, and every push
// send schedules the component's coordinator 250 ms out; a queued push would
// reach Expo over `fetch`. Timers are never advanced, so neither runs.
const fetchStub = vi.fn(() => Promise.reject(new Error("no network in tests")));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchStub);
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  expect(fetchStub).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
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
function seedUser(
  t: TestBackend,
  clerkUserId: string,
  extra: Partial<Pick<Doc<"users">, "firstName" | "lastName">> = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000, ...extra }),
  );
}

async function seedCompetition(
  t: TestBackend,
  createdBy: Id<"users">,
  name: string,
  status: Doc<"competitions">["status"] = "active",
) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name,
      description: "The annual run.",
      status,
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

function seedTeam(
  t: TestBackend,
  competitionId: Id<"competitions">,
  createdBy: Id<"users">,
  name: string,
  extra: { deletedAt?: number } = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("teams", {
      competitionId,
      name,
      joinPolicy: "open",
      createdBy,
      updatedAt: 1000,
      ...extra,
    }),
  );
}

// One reviewer, two Teams of one Competition: three members on A, two on B.
async function seedWorld(t: TestBackend) {
  const reviewerId = await seedUser(t, "user_reviewer");
  const competitionId = await seedCompetition(t, reviewerId, "Urban Legends");
  const teamA = await seedTeam(t, competitionId, reviewerId, "Night Owls");
  const teamB = await seedTeam(t, competitionId, reviewerId, "Early Birds");
  const a = [
    await seedUser(t, "user_a1"),
    await seedUser(t, "user_a2"),
    await seedUser(t, "user_a3"),
  ];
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
      awardEntry(ctx, {
        entry,
        points: 100,
        basis: BASIS,
        recipients,
        createdBy: world.reviewerId,
      }),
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
    await awardEntry(ctx, {
      entry,
      points: 0,
      basis: BASIS,
      recipients,
      createdBy: world.reviewerId,
    }),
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
    const adjustment = {
      competitionId: world.competitionId,
      teamId: world.teamA,
      reason: "Why.",
      createdBy,
    };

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
      ...(await awardEntry(ctx, {
        entry,
        points: 100,
        basis: BASIS,
        recipients,
        createdBy: awardedBy,
      })),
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

    expect(
      await t.run((ctx) => reverseSource(ctx, source, { reason: "Again.", createdBy })),
    ).toEqual([]);
    expect(await ledgerRows(t)).toEqual(before);
  });

  test("reverses an Adjustment, and refuses a ledgerId that is not one", async () => {
    const t = testConvex(modules);
    const world = await seedWorld(t);
    const { entry, recipients } = await seedEntry(t, world.teamA, world.a);
    const createdBy = world.reviewerId;
    const reason = { reason: "Wrong Team.", createdBy };
    const { awardId, adjustmentId, missingId } = await t.run(async (ctx) => {
      const [award] = await awardEntry(ctx, {
        entry,
        points: 100,
        basis: BASIS,
        recipients,
        createdBy,
      });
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
      await plainError(
        t.run((ctx) => reverseSource(ctx, { kind: "adjustment", ledgerId }, reason)),
      );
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

  // Over a hundred writes and two paged rebuilds: alone it takes under a second,
  // but beside the web suite in one turbo run it has passed the default 5s timeout.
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
    expect(await aggregateTotals(t, world.competitionId, [world.teamA])).toEqual({
      [world.teamA]: 0,
    });

    await t.mutation(internal.ledger.rebuildAggregate, { competitionId: world.competitionId });
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(await expectAggregateMatchesLedger(t, world.competitionId)).toEqual(totals);
    expect(await expectAggregateMatchesLedger(t, otherCompetitionId)).toEqual(otherTotals);
  }, 20_000);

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

// ── the Adjustment endpoints and the Ledger reads ─────────────────────────────

const NOW = 1_700_300_000_000;

async function refusalCode(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ConvexError);
    return (error as ConvexError<{ code: string }>).data.code;
  }
  throw new Error("expected a refusal");
}

function as(t: TestBackend, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

function seedCompetitionRole(
  t: TestBackend,
  userId: Id<"users">,
  competitionId: Id<"competitions">,
  role: Doc<"competitionRoles">["role"],
) {
  return t.run((ctx) =>
    ctx.db.insert("competitionRoles", {
      userId,
      competitionId,
      role,
      createdBy: userId,
      updatedAt: 1000,
    }),
  );
}

function seedTeamMember(
  t: TestBackend,
  userId: Id<"users">,
  teamId: Id<"teams">,
  role: Doc<"teamMembers">["role"],
  extra: { leftAt?: number } = {},
) {
  return t.run(async (ctx) => {
    const team = (await ctx.db.get("teams", teamId))!;
    return ctx.db.insert("teamMembers", {
      teamId,
      userId,
      competitionId: team.competitionId,
      role,
      joinedAt: 1000,
      createdBy: userId,
      updatedAt: 1000,
      ...extra,
    });
  });
}

// A manager, a Reviewer and an Admin of one Competition. Team A has a Captain, a
// member and a former member; Team B one Player. The stranger was never on a
// Team.
async function seedAdjustmentWorld(
  t: TestBackend,
  status: Doc<"competitions">["status"] = "active",
) {
  const managerId = await seedUser(t, "user_manager");
  const competitionId = await seedCompetition(t, managerId, "Urban Legends", status);
  await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
  const reviewerId = await seedUser(t, "user_reviewer");
  await seedCompetitionRole(t, reviewerId, competitionId, "reviewer");
  const adminId = await seedUser(t, "user_admin");
  await t.run((ctx) =>
    ctx.db.insert("systemRoles", {
      userId: adminId,
      role: "admin",
      createdBy: adminId,
      updatedAt: 1000,
    }),
  );

  const teamA = await seedTeam(t, competitionId, managerId, "Night Owls");
  const teamB = await seedTeam(t, competitionId, managerId, "Early Birds");
  const captainId = await seedUser(t, "user_captain", { firstName: "Ana", lastName: "Reis" });
  await seedTeamMember(t, captainId, teamA, "captain");
  const memberId = await seedUser(t, "user_member", { firstName: "Mia" });
  await seedTeamMember(t, memberId, teamA, "member");
  const formerId = await seedUser(t, "user_former");
  await seedTeamMember(t, formerId, teamA, "member", { leftAt: 2000 });
  const playerId = await seedUser(t, "user_player");
  await seedTeamMember(t, playerId, teamB, "captain");
  const strangerId = await seedUser(t, "user_stranger");

  return {
    managerId,
    reviewerId,
    adminId,
    competitionId,
    teamA,
    teamB,
    captainId,
    memberId,
    formerId,
    playerId,
    strangerId,
  };
}

function ledgerAndNotifications(t: TestBackend) {
  return t.run(async (ctx) => ({
    ledger: await ctx.db.query("ledger").collect(),
    notifications: await ctx.db.query("notifications").collect(),
  }));
}

function notificationsFor(t: TestBackend, userId: Id<"users">) {
  return t.run((ctx) =>
    ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect(),
  );
}

// An id of the table that names nothing: a row inserted and deleted again.
function missingTeamId(t: TestBackend, competitionId: Id<"competitions">, createdBy: Id<"users">) {
  return t.run(async (ctx) => {
    const id = await ctx.db.insert("teams", {
      competitionId,
      name: "Gone",
      joinPolicy: "open",
      createdBy,
      updatedAt: 1000,
    });
    await ctx.db.delete(id);
    return id;
  });
}

function setStatus(
  t: TestBackend,
  competitionId: Id<"competitions">,
  status: Doc<"competitions">["status"],
) {
  return t.run((ctx) => ctx.db.patch(competitionId, { status }));
}

describe("postAdjustment", () => {
  test("a manager posts a Team-wide Adjustment with the trimmed reason, stamped now", async () => {
    vi.setSystemTime(NOW);
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);

    const ledgerId = await as(t, "user_manager").mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      amount: 25,
      reason: "  Bonus  ",
    });

    const row = await t.run((ctx) => ctx.db.get("ledger", ledgerId));
    expect(row).toEqual({
      _id: ledgerId,
      _creationTime: expect.any(Number),
      competitionId: world.competitionId,
      teamId: world.teamA,
      amount: 25,
      source: { kind: "adjustment", reason: "Bonus" },
      basis: {},
      occurredAt: NOW,
      createdBy: world.managerId,
    });
  });

  test("an Admin may adjust, and so may a manager during registration", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t, "registration");

    for (const caller of ["user_manager", "user_admin"]) {
      const ledgerId = await as(t, caller).mutation(api.ledger.postAdjustment, {
        teamId: world.teamA,
        amount: -3,
        reason: "Late",
      });
      expect(await t.run((ctx) => ctx.db.get("ledger", ledgerId))).toMatchObject({ amount: -3 });
    }
  });

  test("each refusal is triggered by the state it names and writes nothing", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const deletedTeam = await seedTeam(t, world.competitionId, world.managerId, "Gone Owls", {
      deletedAt: 1500,
    });
    const missingTeam = await missingTeamId(t, world.competitionId, world.managerId);
    const valid = { teamId: world.teamA, amount: 5, reason: "Bonus" };
    const before = await ledgerAndNotifications(t);

    const cases: [string, typeof valid & { userId?: Id<"users"> }, string][] = [
      ["user_reviewer", valid, "forbidden"],
      ["user_captain", valid, "forbidden"],
      ["user_manager", { ...valid, teamId: missingTeam }, "notFound"],
      ["user_manager", { ...valid, teamId: deletedTeam }, "notFound"],
      ["user_manager", { ...valid, amount: 0 }, "invalidAmount"],
      ["user_manager", { ...valid, amount: 1.5 }, "invalidAmount"],
      ["user_manager", { ...valid, amount: 10_001 }, "invalidAmount"],
      ["user_manager", { ...valid, amount: -10_001 }, "invalidAmount"],
      ["user_manager", { ...valid, reason: "   " }, "invalidReason"],
      ["user_manager", { ...valid, reason: "a".repeat(201) }, "invalidReason"],
      ["user_manager", { ...valid, userId: world.strangerId }, "notOnTeam"],
      ["user_manager", { ...valid, userId: world.playerId }, "notOnTeam"],
    ];
    for (const [caller, args, code] of cases) {
      expect(await refusalCode(as(t, caller).mutation(api.ledger.postAdjustment, args))).toBe(code);
    }

    await setStatus(t, world.competitionId, "ended");
    expect(
      await refusalCode(as(t, "user_manager").mutation(api.ledger.postAdjustment, valid)),
    ).toBe("competitionEnded");

    expect(await ledgerAndNotifications(t)).toEqual(before);
  });

  test("accepts the bounds, and a User whose only stint on the Team has ended", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const manager = as(t, "user_manager");

    for (const args of [
      { teamId: world.teamA, amount: 10_000, reason: "Max" },
      { teamId: world.teamA, amount: -10_000, reason: "Min" },
      { teamId: world.teamA, amount: 1, reason: "a".repeat(200) },
      { teamId: world.teamA, userId: world.formerId, amount: 2, reason: "Before leaving" },
    ]) {
      await manager.mutation(api.ledger.postAdjustment, args);
    }

    const rows = await ledgerRows(t);
    expect(rows.map((row) => row.amount)).toEqual([10_000, -10_000, 1, 2]);
    expect(rows[3]).toMatchObject({ userId: world.formerId });
  });

  test("a User-targeted Adjustment and its Reversal move the Team and User totals together", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const manager = as(t, "user_manager");
    await manager.mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      amount: 10,
      reason: "Bonus",
    });
    const keys = [world.teamA, `${world.teamA}/${world.memberId}`];
    const totals = () => aggregateTotals(t, world.competitionId, keys);
    const prior = await totals();

    const ledgerId = await manager.mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      userId: world.memberId,
      amount: -7,
      reason: "Penalty",
    });
    expect(await totals()).toEqual({
      [keys[0]!]: prior[keys[0]!]! - 7,
      [keys[1]!]: prior[keys[1]!]! - 7,
    });

    await manager.mutation(api.ledger.reverseAdjustment, { ledgerId, reason: "Wrong member" });
    expect(await totals()).toEqual(prior);
    await expectAggregateMatchesLedger(t, world.competitionId);
  });

  test("a User-targeted Adjustment notifies that User alone, and queues their push", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, {
        userId: world.memberId,
        pushToken: "ExponentPushToken[m]",
      }),
    );

    const ledgerId = await as(t, "user_manager").mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      userId: world.memberId,
      amount: 4,
      reason: " Photos ",
    });

    const rows = (await ledgerAndNotifications(t)).notifications;
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId: world.memberId,
      competitionId: world.competitionId,
      actorId: world.managerId,
      event: {
        kind: "adjustmentPosted",
        ledgerId,
        teamId: world.teamA,
        amount: 4,
        reason: "Photos",
        reversal: false,
      },
    });
    const pushes = await t.run((ctx) =>
      pushNotifications.getNotificationsForUser(ctx, { userId: world.memberId }),
    );
    expect(pushes).toHaveLength(1);
  });

  test("a Team-wide Adjustment notifies the live roster, not an ended stint or the posting Admin", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    await seedTeamMember(t, world.adminId, world.teamA, "member");

    const ledgerId = await as(t, "user_admin").mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      amount: 15,
      reason: "Bonus",
    });

    const rows = (await ledgerAndNotifications(t)).notifications;
    expect(rows.map((row) => row.userId).sort()).toEqual([world.captainId, world.memberId].sort());
    for (const row of rows) {
      expect(row.event).toEqual({
        kind: "adjustmentPosted",
        ledgerId,
        teamId: world.teamA,
        amount: 15,
        reason: "Bonus",
        reversal: false,
      });
    }
    expect(await notificationsFor(t, world.formerId)).toEqual([]);
    expect(await notificationsFor(t, world.adminId)).toEqual([]);
  });
});

describe("reverseAdjustment", () => {
  // An Entry award and a MissionClaim award on Team A, and a reversed Adjustment.
  async function seedRows(t: TestBackend, world: Awaited<ReturnType<typeof seedAdjustmentWorld>>) {
    const entry = await seedEntry(t, world.teamA, [world.captainId, world.memberId]);
    const claim = await seedClaim(t, world.teamA, world.captainId);
    const createdBy = world.managerId;
    const [entryRow, claimRow] = await t.run(async (ctx) => [
      (await awardEntry(ctx, { ...entry, points: 10, basis: BASIS, createdBy }))[0]!,
      (await awardMissionClaim(ctx, { claim, points: 50, createdBy }))[0]!,
    ]);
    const manager = as(t, "user_manager");
    const reversedId = await manager.mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      amount: 3,
      reason: "Typo",
    });
    const reversalId = await manager.mutation(api.ledger.reverseAdjustment, {
      ledgerId: reversedId,
      reason: "Undo",
    });
    const adjustmentId = await manager.mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      amount: 8,
      reason: "Bonus",
    });

    return { entryId: entryRow._id, claimId: claimRow._id, reversedId, reversalId, adjustmentId };
  }

  test("each refusal is triggered by the state it names and writes nothing", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const rows = await seedRows(t, world);
    const before = await ledgerAndNotifications(t);
    const valid = { ledgerId: rows.adjustmentId, reason: "Undo" };

    const cases: [string, typeof valid, string][] = [
      ["user_reviewer", valid, "forbidden"],
      ["user_player", valid, "forbidden"],
      ["user_manager", { ...valid, ledgerId: rows.entryId }, "notFound"],
      ["user_manager", { ...valid, ledgerId: rows.claimId }, "notFound"],
      ["user_manager", { ...valid, ledgerId: rows.reversalId }, "notFound"],
      ["user_manager", { ...valid, reason: "  " }, "invalidReason"],
      ["user_manager", { ...valid, reason: "a".repeat(201) }, "invalidReason"],
      ["user_manager", { ...valid, ledgerId: rows.reversedId }, "alreadyReversed"],
    ];
    for (const [caller, args, code] of cases) {
      expect(await refusalCode(as(t, caller).mutation(api.ledger.reverseAdjustment, args))).toBe(
        code,
      );
    }

    await setStatus(t, world.competitionId, "ended");
    expect(
      await refusalCode(as(t, "user_manager").mutation(api.ledger.reverseAdjustment, valid)),
    ).toBe("competitionEnded");

    expect(await ledgerAndNotifications(t)).toEqual(before);
  });

  test("a missing row is notFound", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const ledgerId = await t.run(async (ctx) => {
      const row = await writeAdjustment(ctx, {
        competitionId: world.competitionId,
        teamId: world.teamA,
        amount: 1,
        reason: "Raw",
        createdBy: world.managerId,
      });
      const { _id, _creationTime, ...payload } = row;
      const missingId = await ctx.db.insert("ledger", payload);
      await ctx.db.delete(missingId);
      return missingId;
    });

    expect(
      await refusalCode(
        as(t, "user_manager").mutation(api.ledger.reverseAdjustment, { ledgerId, reason: "Undo" }),
      ),
    ).toBe("notFound");
  });

  test("reverses an Adjustment on a Team soft-deleted after posting, and only once", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const manager = as(t, "user_manager");
    const ledgerId = await manager.mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      amount: -4,
      reason: "Penalty",
    });
    await t.run((ctx) => ctx.db.patch(world.teamA, { deletedAt: 3000 }));

    const reversalId = await manager.mutation(api.ledger.reverseAdjustment, {
      ledgerId,
      reason: " Undo ",
    });

    expect(await t.run((ctx) => ctx.db.get("ledger", reversalId))).toMatchObject({
      amount: 4,
      reversalOf: ledgerId,
      reason: "Undo",
      createdBy: world.managerId,
    });
    const again = manager.mutation(api.ledger.reverseAdjustment, { ledgerId, reason: "Again" });
    expect(await refusalCode(again)).toBe("alreadyReversed");
    expect(await ledgerRows(t)).toHaveLength(2);
  });

  test("tells the same audience, carrying the Reversal's id, negated amount and own reason", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const manager = as(t, "user_manager");
    const teamWideId = await manager.mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      amount: 6,
      reason: "Bonus",
    });
    const targetedId = await manager.mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      userId: world.memberId,
      amount: -2,
      reason: "Penalty",
    });
    const before = (await ledgerAndNotifications(t)).notifications.map((row) => row._id);

    const teamWideReversal = await manager.mutation(api.ledger.reverseAdjustment, {
      ledgerId: teamWideId,
      reason: " Double counted ",
    });
    const targetedReversal = await manager.mutation(api.ledger.reverseAdjustment, {
      ledgerId: targetedId,
      reason: "Wrong member",
    });

    const added = (await ledgerAndNotifications(t)).notifications.filter(
      (row) => !before.includes(row._id),
    );
    const event = (ledgerId: Id<"ledger">, amount: number, reason: string) => ({
      kind: "adjustmentPosted",
      ledgerId,
      teamId: world.teamA,
      amount,
      reason,
      reversal: true,
    });
    expect(added.map((row) => [row.userId, row.event])).toEqual([
      [world.captainId, event(teamWideReversal, -6, "Double counted")],
      [world.memberId, event(teamWideReversal, -6, "Double counted")],
      [world.memberId, event(targetedReversal, 2, "Wrong member")],
    ]);
  });
});

describe("listForTeam", () => {
  // A Team-wide +5, a User-targeted -7 and the Reversal of the -7, in that order.
  async function seedThreeRows(
    t: TestBackend,
    world: Awaited<ReturnType<typeof seedAdjustmentWorld>>,
  ) {
    const manager = as(t, "user_manager");
    const teamWideId = await manager.mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      amount: 5,
      reason: "Bonus",
    });
    const reversedId = await manager.mutation(api.ledger.postAdjustment, {
      teamId: world.teamA,
      userId: world.captainId,
      amount: -7,
      reason: "Penalty",
    });
    const reversalId = await manager.mutation(api.ledger.reverseAdjustment, {
      ledgerId: reversedId,
      reason: "Wrong member",
    });
    return { teamWideId, reversedId, reversalId };
  }

  test("refuses a signed-out caller, and any signed-in User reads newest first, a reversed row naming its Reversal", async () => {
    vi.setSystemTime(NOW);
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const { teamWideId, reversedId, reversalId } = await seedThreeRows(t, world);

    expect(
      await refusalCode(t.query(api.ledger.listForTeam, { teamId: world.teamA, limit: 10 })),
    ).toBe("unauthenticated");

    const page = await as(t, "user_player").query(api.ledger.listForTeam, {
      teamId: world.teamA,
      limit: 10,
    });
    expect(page).toEqual({
      rows: [
        {
          ledgerId: reversalId,
          postedAt: expect.any(Number),
          occurredAt: NOW,
          sourceKind: "adjustment",
          amount: 7,
          user: { displayName: "Ana Reis" },
          reason: "Wrong member",
          reversal: true,
          reversed: false,
        },
        {
          ledgerId: reversedId,
          postedAt: expect.any(Number),
          occurredAt: NOW,
          sourceKind: "adjustment",
          amount: -7,
          user: { displayName: "Ana Reis" },
          reason: "Penalty",
          reversal: false,
          reversed: true,
          reversedBy: reversalId,
        },
        {
          ledgerId: teamWideId,
          postedAt: expect.any(Number),
          occurredAt: NOW,
          sourceKind: "adjustment",
          amount: 5,
          reason: "Bonus",
          reversal: false,
          reversed: false,
        },
      ],
      hasMore: false,
    });
    // Newest posted first, which the Ledger's day headings group by.
    const posted = page.rows.map((row) => row.postedAt);
    expect(posted).toEqual([...posted].sort((a, b) => b - a));
  });

  test("a limit below the row count reports more", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const { reversedId, reversalId } = await seedThreeRows(t, world);
    const player = as(t, "user_player");

    const two = await player.query(api.ledger.listForTeam, { teamId: world.teamA, limit: 2 });
    expect(two.rows.map((row) => row.ledgerId)).toEqual([reversalId, reversedId]);
    expect(two.hasMore).toBe(true);
    const three = await player.query(api.ledger.listForTeam, { teamId: world.teamA, limit: 3 });
    expect(three.rows).toHaveLength(3);
    expect(three.hasMore).toBe(false);
  });

  test("an Entry row carries no reason, and a Deleted User's row the marker", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const entry = await seedEntry(t, world.teamA, [world.memberId]);
    await t.run((ctx) =>
      awardEntry(ctx, { ...entry, points: 10, basis: BASIS, createdBy: world.managerId }),
    );
    await t.run((ctx) => ctx.db.patch(world.memberId, { deletedAt: 3000 }));

    const { rows } = await as(t, "user_player").query(api.ledger.listForTeam, {
      teamId: world.teamA,
      limit: 10,
    });
    expect(rows).toEqual([
      expect.objectContaining({ sourceKind: "entry", amount: 10, user: { deleted: true } }),
    ]);
    expect(rows[0]).not.toHaveProperty("reason");
  });

  test("a soft-deleted Team is seen by the manager alone, and a draft's Team by no Player", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    await seedThreeRows(t, world);
    await t.run((ctx) => ctx.db.patch(world.teamA, { deletedAt: 3000 }));

    const args = { teamId: world.teamA, limit: 10 };
    expect(await refusalCode(as(t, "user_player").query(api.ledger.listForTeam, args))).toBe(
      "notFound",
    );
    expect((await as(t, "user_manager").query(api.ledger.listForTeam, args)).rows).toHaveLength(3);

    await setStatus(t, world.competitionId, "draft");
    const draftArgs = { teamId: world.teamB, limit: 10 };
    expect(await refusalCode(as(t, "user_player").query(api.ledger.listForTeam, draftArgs))).toBe(
      "notFound",
    );
    expect(await as(t, "user_manager").query(api.ledger.listForTeam, draftArgs)).toEqual({
      rows: [],
      hasMore: false,
    });
  });
});

describe("listForCompetition", () => {
  // Rows alternate between the Teams, so newest first is not grouped by Team: an
  // Entry award on B, then Adjustments on A, B and A, and a Reversal on B.
  async function seedMixedRows(
    t: TestBackend,
    world: Awaited<ReturnType<typeof seedAdjustmentWorld>>,
  ) {
    const entry = await seedEntry(t, world.teamB, [world.playerId]);
    const [entryRow] = await t.run((ctx) =>
      awardEntry(ctx, { ...entry, points: 20, basis: BASIS, createdBy: world.managerId }),
    );
    const manager = as(t, "user_manager");
    const post = (teamId: Id<"teams">, amount: number) =>
      manager.mutation(api.ledger.postAdjustment, { teamId, amount, reason: "Adjusted" });
    const a1 = await post(world.teamA, 1);
    const b1 = await post(world.teamB, 2);
    const a2 = await post(world.teamA, 3);
    const b1Reversal = await manager.mutation(api.ledger.reverseAdjustment, {
      ledgerId: b1,
      reason: "Undo",
    });
    return { entryId: entryRow!._id, a1, b1, a2, b1Reversal };
  }

  test("is forbidden to a Reviewer and a Player", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const args = { competitionId: world.competitionId, limit: 10 };

    for (const caller of ["user_reviewer", "user_player"]) {
      expect(await refusalCode(as(t, caller).query(api.ledger.listForCompetition, args))).toBe(
        "forbidden",
      );
    }
  });

  test("mixes the Teams newest first, each row naming its Team", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const ids = await seedMixedRows(t, world);
    const args = { competitionId: world.competitionId, limit: 10 };

    for (const caller of ["user_manager", "user_admin"]) {
      const page = await as(t, caller).query(api.ledger.listForCompetition, args);
      expect(page.hasMore).toBe(false);
      expect(page.rows.map((row) => row.ledgerId)).toEqual([
        ids.b1Reversal,
        ids.a2,
        ids.b1,
        ids.a1,
        ids.entryId,
      ]);
      expect(page.rows.map((row) => row.team)).toEqual([
        { teamId: world.teamB, name: "Early Birds" },
        { teamId: world.teamA, name: "Night Owls" },
        { teamId: world.teamB, name: "Early Birds" },
        { teamId: world.teamA, name: "Night Owls" },
        { teamId: world.teamB, name: "Early Birds" },
      ]);
    }

    const four = await as(t, "user_manager").query(api.ledger.listForCompetition, {
      ...args,
      limit: 4,
    });
    expect(four.rows).toHaveLength(4);
    expect(four.hasMore).toBe(true);
  });

  test("filters by Team and by source kind, each with its own hasMore", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const ids = await seedMixedRows(t, world);
    const manager = as(t, "user_manager");
    const list = (args: {
      limit: number;
      teamId?: Id<"teams">;
      sourceKind?: "adjustment" | "reversal";
    }) =>
      manager.query(api.ledger.listForCompetition, { competitionId: world.competitionId, ...args });

    const teamB = await list({ teamId: world.teamB, limit: 3 });
    expect(teamB.rows.map((row) => row.ledgerId)).toEqual([ids.b1Reversal, ids.b1, ids.entryId]);
    expect(teamB.hasMore).toBe(false);
    expect((await list({ teamId: world.teamB, limit: 2 })).hasMore).toBe(true);

    const adjustments = await list({ sourceKind: "adjustment", limit: 4 });
    expect(adjustments.rows.map((row) => row.ledgerId)).toEqual([
      ids.b1Reversal,
      ids.a2,
      ids.b1,
      ids.a1,
    ]);
    expect(adjustments.hasMore).toBe(false);
    expect((await list({ sourceKind: "adjustment", limit: 3 })).hasMore).toBe(true);
  });

  test("the reversal source lists only Reversals, of any kind", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const ids = await seedMixedRows(t, world);
    const reversals = await as(t, "user_manager").query(api.ledger.listForCompetition, {
      competitionId: world.competitionId,
      sourceKind: "reversal",
      limit: 4,
    });
    expect(reversals.rows.map((row) => row.ledgerId)).toEqual([ids.b1Reversal]);
    expect(reversals.rows.every((row) => row.reversal)).toBe(true);
    expect(reversals.hasMore).toBe(false);
  });
});

describe("adjustmentTargets", () => {
  test("lists every User who has been on the Team, a left one included, to its managers alone", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const args = { teamId: world.teamA };

    for (const caller of ["user_manager", "user_admin"]) {
      const targets = await as(t, caller).query(api.ledger.adjustmentTargets, args);
      expect(targets.map((target) => target.userId).sort()).toEqual(
        [world.captainId, world.memberId, world.formerId].sort(),
      );
      expect(targets.find((target) => target.userId === world.captainId)?.user).toEqual({
        displayName: "Ana Reis",
      });
    }
    for (const caller of ["user_reviewer", "user_player"]) {
      expect(await refusalCode(as(t, caller).query(api.ledger.adjustmentTargets, args))).toBe(
        "forbidden",
      );
    }
  });

  test("a missing Team is notFound", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const teamId = await missingTeamId(t, world.competitionId, world.managerId);

    expect(
      await refusalCode(as(t, "user_manager").query(api.ledger.adjustmentTargets, { teamId })),
    ).toBe("notFound");
  });

  test("the session and permission are checked before the Team, so no caller learns whether one exists", async () => {
    const t = testConvex(modules);
    const world = await seedAdjustmentWorld(t);
    const missing = await missingTeamId(t, world.competitionId, world.managerId);
    const deleted = await seedTeam(t, world.competitionId, world.managerId, "Gone Owls", {
      deletedAt: 1500,
    });

    for (const teamId of [missing, world.teamA, deleted]) {
      expect(await refusalCode(t.query(api.ledger.adjustmentTargets, { teamId }))).toBe(
        "unauthenticated",
      );
    }
    // A live Team and a deleted one look alike to a non-manager.
    for (const teamId of [world.teamA, deleted]) {
      expect(
        await refusalCode(as(t, "user_player").query(api.ledger.adjustmentTargets, { teamId })),
      ).toBe("forbidden");
    }
    // A deleted Team takes no Adjustment, so its managers get notFound, as postAdjustment refuses it.
    expect(
      await refusalCode(
        as(t, "user_manager").query(api.ledger.adjustmentTargets, { teamId: deleted }),
      ),
    ).toBe("notFound");
  });
});
