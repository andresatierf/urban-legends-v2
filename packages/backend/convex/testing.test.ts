import { ConvexError } from "convex/values";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { internal } from "./_generated/api";
import type { TableNames } from "./_generated/dataModel";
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
