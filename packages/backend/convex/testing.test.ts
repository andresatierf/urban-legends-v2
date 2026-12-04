import { ConvexError } from "convex/values";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { internal } from "./_generated/api";
import type { TableNames } from "./_generated/dataModel";
import { awardMissionClaim, ledgerAggregate } from "./ledger";
import { PRESETS } from "./presets";
import schema from "./schema";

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

const TABLE_NAMES = Object.keys(schema.tables) as TableNames[];

// Bootstrapping the Admin notifies them, and every push send schedules the
// component's coordinator 250 ms out; a queued push would reach Expo over
// `fetch`. Timers are faked and never advanced, so neither runs.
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
  vi.unstubAllEnvs();
});

async function refusalCode(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ConvexError);
    return (error as ConvexError<{ code: string }>).data.code;
  }
  throw new Error("expected a refusal");
}

// Row count per table, so a wipe can be shown to have reached every table, and a
// refused one none.
function rowCounts(t: TestBackend) {
  return t.run(async (ctx) => {
    const counts: Partial<Record<TableNames, number>> = {};
    for (const table of TABLE_NAMES) {
      counts[table] = (await ctx.db.query(table).collect()).length;
    }
    return counts;
  });
}

// Both season fixtures, plus a live User made the first Admin, so `systemRoles`
// has a row too.
async function seedEverything(t: TestBackend) {
  vi.stubEnv("ALLOW_DESTRUCTIVE_DEV_TOOLS", "true");
  await t.action(internal.devTools.seed, {});
  await t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId: "user_me", clerkUpdatedAt: 1000, updatedAt: 1000 }),
  );
  await t.mutation(internal.systemRoles.bootstrapAdmin, { clerkUserId: "user_me" });
}

test.each([[undefined], [""], ["false"], ["1"], ["TRUE"]])(
  "clearAll refuses forbidden when the variable is %j and deletes nothing",
  async (value) => {
    const t = testConvex(modules);
    await seedEverything(t);
    const before = await rowCounts(t);
    vi.stubEnv("ALLOW_DESTRUCTIVE_DEV_TOOLS", value);

    expect(await refusalCode(t.mutation(internal.testing.clearAll, {}))).toBe("forbidden");
    expect(await rowCounts(t)).toEqual(before);
  },
);

test("clearAll empties every table once the variable is exactly true", async () => {
  const t = testConvex(modules);
  await seedEverything(t);
  const before = await rowCounts(t);
  expect(before.users).toBeGreaterThan(0);
  expect(before.systemRoles).toBeGreaterThan(0);

  await t.mutation(internal.testing.clearAll, {});

  const after = await rowCounts(t);
  expect(Object.keys(after).sort()).toEqual([...TABLE_NAMES].sort());
  expect(Object.values(after).every((count) => count === 0)).toBe(true);
});

test("clearAll empties the Standings aggregate along with the ledger", async () => {
  const t = testConvex(modules);
  vi.stubEnv("ALLOW_DESTRUCTIVE_DEV_TOOLS", "true");
  // One MissionClaim award, written through the ledger module as the app writes
  // one, so the aggregate holds it.
  const namespace = await t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", {
      clerkUserId: "user_me",
      clerkUpdatedAt: 1000,
      updatedAt: 1000,
    });
    const competitionId = await ctx.db.insert("competitions", {
      name: "Urban Legends",
      description: "The annual run.",
      status: "active",
      startsAt: 1_700_000_000_000,
      endsAt: 1_700_600_000_000,
      registrationOpensAt: 1_699_000_000_000,
      registrationClosesAt: 1_699_900_000_000,
      config: PRESETS["2026"].config,
      configVersion: 1,
      createdBy: userId,
      updatedAt: 1000,
    });
    const teamId = await ctx.db.insert("teams", {
      competitionId,
      name: "Night Owls",
      joinPolicy: "open",
      createdBy: userId,
      updatedAt: 1000,
    });
    const missionId = await ctx.db.insert("missions", {
      competitionId,
      title: "Climb every stair",
      description: "Whole Team in frame.",
      startsAt: 1_700_000_000_000,
      endsAt: 1_700_600_000_000,
      points: 50,
      maxCompletionsPerTeam: 1,
      status: "open",
      createdBy: userId,
      updatedAt: 1000,
    });
    const claimId = await ctx.db.insert("missionClaims", {
      missionId,
      teamId,
      competitionId,
      initiator: "team",
      status: "approved",
      linkedEntryIds: [],
      createdBy: userId,
      updatedAt: 1000,
    });
    const claim = (await ctx.db.get("missionClaims", claimId))!;
    await awardMissionClaim(ctx, { claim, points: 50, createdBy: userId });
    return competitionId;
  });
  expect(await t.run((ctx) => ledgerAggregate.sum(ctx, { namespace }))).toBe(50);

  await t.mutation(internal.testing.clearAll, {});

  expect(await t.run((ctx) => ledgerAggregate.sum(ctx, { namespace }))).toBe(0);
});
