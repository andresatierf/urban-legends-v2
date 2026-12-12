import type { TestConvex } from "convex-test";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { internal } from "./_generated/api";
import type { TableNames } from "./_generated/dataModel";
import { SEASON_FIXTURE_FILES } from "./devTools";
import { ledgerAggregate } from "./ledger";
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

// The seed posts Adjustments and bootstrapAdmin notifies the new Admin, and
// every push send schedules the component's coordinator 250 ms out; a queued
// push would reach Expo over `fetch`. Timers are faked and never advanced, so
// neither runs.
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

// Row count per table, so a refused or skipped run can be shown to have
// written nothing anywhere, not just in the tables a test happens to name.
function rowCounts(t: TestConvex<typeof schema>) {
  return t.run(async (ctx) => {
    const counts: Partial<Record<TableNames, number>> = {};
    for (const table of TABLE_NAMES) {
      counts[table] = (await ctx.db.query(table).collect()).length;
    }
    return counts;
  });
}

function storedFileCount(t: TestConvex<typeof schema>) {
  return t.run(async (ctx) => (await ctx.db.system.query("_storage").collect()).length);
}

function allowDestructiveDevTools() {
  vi.stubEnv("ALLOW_DESTRUCTIVE_DEV_TOOLS", "true");
}

test("seed refuses forbidden while the variable is unset and writes nothing", async () => {
  const t = testConvex(modules);
  vi.stubEnv("ALLOW_DESTRUCTIVE_DEV_TOOLS", undefined);

  expect(await refusalCode(t.action(internal.devTools.seed, {}))).toBe("forbidden");

  const counts = await rowCounts(t);
  expect(counts.users).toBe(0);
  expect(counts.competitions).toBe(0);
  expect(counts.evidence).toBe(0);
  expect(Object.values(counts).every((count) => count === 0)).toBe(true);
  // Refused before storing anything, so no orphan blobs either.
  expect(await storedFileCount(t)).toBe(0);
});

test.each([[undefined], [""], ["false"], ["1"], ["TRUE"]])(
  "seedSeason refuses forbidden when the variable is %j and writes nothing",
  async (value) => {
    const t = testConvex(modules);
    vi.stubEnv("ALLOW_DESTRUCTIVE_DEV_TOOLS", value);

    expect(
      await refusalCode(
        t.mutation(internal.devTools.seedSeason, { presetKey: "2026", storageIds: [] }),
      ),
    ).toBe("forbidden");
    expect(Object.values(await rowCounts(t)).every((count) => count === 0)).toBe(true);
  },
);

test("seed loads both Presets' seasons once the variable is exactly true", async () => {
  const t = testConvex(modules);
  allowDestructiveDevTools();

  expect(await t.action(internal.devTools.seed, {})).toEqual({
    seeded: ["2025", "2026"],
    skipped: [],
  });

  const tables = await t.run(async (ctx) => ({
    competitions: await ctx.db.query("competitions").collect(),
    users: await ctx.db.query("users").collect(),
    evidence: await ctx.db.query("evidence").collect(),
    pendingUploads: await ctx.db.query("pendingUploads").collect(),
    missions: await ctx.db.query("missions").collect(),
    teams: await ctx.db.query("teams").collect(),
    ledger: await ctx.db.query("ledger").collect(),
  }));

  expect(
    tables.competitions
      .map((row) => row.presetKey)
      .sort((a, b) => String(a).localeCompare(String(b))),
  ).toEqual(["2025", "2026"]);
  const clerkUserIds = tables.users.map((row) => row.clerkUserId);
  expect(clerkUserIds).toContain("user_2025_creator");
  expect(clerkUserIds).toContain("user_2026_creator");
  // The fixture's two plus the seed's three open or rejected Entries', per Preset,
  // and the four on 2026's seeded Mission claims.
  expect(tables.evidence).toHaveLength(14);
  expect(tables.pendingUploads).toHaveLength(2);

  // Per Preset, an Entry in every status, each on its own day.
  const entries = await t.run((ctx) => ctx.db.query("entries").collect());
  for (const competition of tables.competitions) {
    const own = entries.filter((row) => row.competitionId === competition._id);
    expect(own.map((row) => row.status).sort()).toEqual([
      "approved",
      "deleted",
      "incomplete",
      "pending",
      "rejected",
    ]);
    expect(
      new Set(own.map((row) => new Date(row.occurredAt).toISOString().slice(0, 10))).size,
    ).toBe(5);
  }
  // The seeded blobs are images the Evidence viewer can show.
  const types = await t.run(async (ctx) =>
    (await ctx.db.system.query("_storage").collect()).map((row) => row.contentType),
  );
  expect(types.every((type) => type === "image/png")).toBe(true);

  const competitionOf = (presetKey: string) =>
    tables.competitions.find((row) => row.presetKey === presetKey)?._id;
  expect(new Set(tables.missions.map((row) => row.competitionId))).toEqual(
    new Set([competitionOf("2026")]),
  );

  // Every Evidence and pending upload points at a blob the action stored.
  const storageIds = [...tables.evidence, ...tables.pendingUploads].map((row) => row.storageId);
  expect(new Set(storageIds).size).toBe(storageIds.length);
  const urls = await t.run((ctx) => Promise.all(storageIds.map((id) => ctx.storage.getUrl(id))));
  expect(urls.every((url) => url !== null)).toBe(true);

  // Each seeded Team's Standings total is the hand sum of its rows.
  expect(tables.teams).toHaveLength(2);
  for (const team of tables.teams) {
    const handSum = tables.ledger
      .filter((row) => row.teamId === team._id)
      .reduce((total, row) => total + row.amount, 0);
    const total = await t.run((ctx) =>
      ledgerAggregate.sum(ctx, {
        namespace: team.competitionId,
        bounds: { prefix: [team._id] },
      }),
    );
    expect(total).not.toBe(0);
    expect(total).toBe(handSum);
  }

  // Per Preset the seed's own Adjustments, told apart from the fixture's by
  // their reason (a Reversal copies it), cover both signs and both targets, and
  // exactly one of them is reversed by hand.
  for (const competition of tables.competitions) {
    const rows = tables.ledger.filter(
      (row) =>
        row.competitionId === competition._id &&
        row.source.kind === "adjustment" &&
        row.source.reason.startsWith("Seed:"),
    );
    const originals = rows.filter((row) => row.reversalOf === undefined);
    expect(originals.some((row) => row.amount > 0)).toBe(true);
    expect(originals.some((row) => row.amount < 0)).toBe(true);
    expect(originals.some((row) => row.userId === undefined)).toBe(true);
    expect(originals.some((row) => row.userId !== undefined)).toBe(true);
    expect(rows.filter((row) => row.reversalOf !== undefined)).toHaveLength(1);
  }
});

test("seed gives the 2026 season six placeholder Missions in every status, with claims in every status", async () => {
  const t = testConvex(modules);
  allowDestructiveDevTools();
  await t.action(internal.devTools.seed, {});

  const { competition, missions, claims, evidence, ledger } = await t.run(async (ctx) => {
    const competition = (await ctx.db.query("competitions").collect()).find(
      (row) => row.presetKey === "2026",
    )!;
    const missions = (await ctx.db.query("missions").collect()).filter((row) =>
      row.title.startsWith("Seed:"),
    );
    const claims = (await ctx.db.query("missionClaims").collect()).filter((row) =>
      missions.some((mission) => mission._id === row.missionId),
    );
    return {
      competition,
      missions,
      claims,
      evidence: await ctx.db.query("evidence").collect(),
      ledger: await ctx.db.query("ledger").collect(),
    };
  });

  expect(missions).toHaveLength(6);
  for (const mission of missions) {
    expect(mission).toMatchObject({ competitionId: competition._id, maxCompletionsPerTeam: 1 });
  }
  expect(new Set(missions.map((row) => row.status))).toEqual(new Set(["draft", "open", "closed"]));
  const draftIds = missions.filter((row) => row.status === "draft").map((row) => row._id);
  expect(claims.some((row) => draftIds.includes(row.missionId))).toBe(false);

  expect(new Set(claims.map((row) => row.status))).toEqual(
    new Set(["pending", "approved", "rejected", "withdrawn"]),
  );
  expect(claims.some((row) => row.initiator === "reviewer" && row.status === "approved")).toBe(
    true,
  );
  expect(claims.find((row) => row.status === "rejected")?.rejectionReason).toMatch(/^Seed:/);

  // Pending and reviewed Team claims keep stored placeholder Evidence; a
  // withdrawn claim's is gone.
  const evidenceOf = (claimId: string) =>
    evidence.filter(
      (row) => row.owner.kind === "missionClaim" && row.owner.missionClaimId === claimId,
    );
  for (const claim of claims) {
    const own = evidenceOf(claim._id);
    if (claim.initiator === "team" && claim.status !== "withdrawn")
      expect(own.length).toBeGreaterThan(0);
    if (claim.status === "withdrawn" || claim.initiator === "reviewer") expect(own).toEqual([]);
  }

  // Each approved claim stands in the Ledger at its Mission's points.
  for (const claim of claims.filter((row) => row.status === "approved")) {
    const rows = ledger.filter(
      (row) => row.source.kind === "missionClaim" && row.source.missionClaimId === claim._id,
    );
    const mission = missions.find((row) => row._id === claim.missionId)!;
    expect(rows.map((row) => row.amount)).toEqual([mission.points]);
  }
});

test("a second seed skips both Presets and changes no table", async () => {
  const t = testConvex(modules);
  allowDestructiveDevTools();
  await t.action(internal.devTools.seed, {});
  const before = await rowCounts(t);

  expect(await t.action(internal.devTools.seed, {})).toEqual({
    seeded: [],
    skipped: ["2025", "2026"],
  });
  expect(await rowCounts(t)).toEqual(before);
  // The blobs stored for the skipped Presets are deleted again.
  expect(await storedFileCount(t)).toBe(
    SEASON_FIXTURE_FILES["2025"] + SEASON_FIXTURE_FILES["2026"],
  );
});

test.each([
  ["too few", SEASON_FIXTURE_FILES["2026"] - 1, /wants more than/],
  ["too many", SEASON_FIXTURE_FILES["2026"] + 1, /left 1 of .* files unused/],
])(
  "seedSeason throws on %s files for the fixture and writes nothing",
  async (_, fileCount, message) => {
    const t = testConvex(modules);
    allowDestructiveDevTools();
    const storageIds = await t.run((ctx) =>
      Promise.all(Array.from({ length: fileCount }, () => ctx.storage.store(new Blob(["seed"])))),
    );

    await expect(
      t.mutation(internal.devTools.seedSeason, { presetKey: "2026", storageIds }),
    ).rejects.toThrow(message);
    expect(Object.values(await rowCounts(t)).every((count) => count === 0)).toBe(true);
  },
);

describe("bootstrapAdmin after the seed", () => {
  test("the seed grants no Admin, so bootstrapAdmin still works for a live User", async () => {
    const t = testConvex(modules);
    allowDestructiveDevTools();
    await t.action(internal.devTools.seed, {});
    const userId = await t.run((ctx) =>
      ctx.db.insert("users", { clerkUserId: "user_me", clerkUpdatedAt: 1000, updatedAt: 1000 }),
    );

    await t.mutation(internal.systemRoles.bootstrapAdmin, { clerkUserId: "user_me" });

    const admins = await t.run((ctx) =>
      ctx.db
        .query("systemRoles")
        .withIndex("by_role", (q) => q.eq("role", "admin"))
        .collect(),
    );
    expect(admins).toHaveLength(1);
    expect(admins[0]).toMatchObject({ userId, createdBy: userId });
  });
});
