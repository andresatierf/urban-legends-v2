import { type Configuration } from "@urban-legends/domain";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, type MockInstance, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { PRESETS } from "./presets";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

const modules = import.meta.glob("./**/*.*s");

// Recording and fulfilling notify, and every push send schedules the
// component's coordinator; timers are faked and never advanced, so no push
// reaches `fetch`.
const fetchStub = vi.fn(() => Promise.reject(new Error("no network in tests")));

// Inside the seeded scoring window: Friday 2023-11-17, 22:13 UTC.
const NOW = 1_700_000_000_000 + 3 * DAY();
const STARTS_AT = 1_700_000_000_000;
const ENDS_AT = 1_700_600_000_000;

function DAY() {
  return 24 * 60 * 60 * 1000;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  vi.stubGlobal("fetch", fetchStub);
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  expect(fetchStub).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

// Seed helpers stay in this file: a non-test module under convex/ would be
// bundled by Convex.
function seedUser(t: TestBackend, clerkUserId: string, firstName?: string) {
  return t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId,
      clerkUpdatedAt: 1000,
      updatedAt: 1000,
      ...(firstName !== undefined && { firstName }),
    }),
  );
}

// No Caps unless a test asks for them, so tests that record several Entries
// don't trip the presets' daily Cap.
const NO_CAPS: Configuration = { ...PRESETS["2026"].config, caps: [] };

function seedCompetition(
  t: TestBackend,
  createdBy: Id<"users">,
  status: Doc<"competitions">["status"],
  config: Configuration = NO_CAPS,
) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name: `Urban Legends ${status}`,
      description: "The annual run.",
      status,
      startsAt: STARTS_AT,
      endsAt: ENDS_AT,
      registrationOpensAt: 1_699_000_000_000,
      registrationClosesAt: 1_699_900_000_000,
      config,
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

function seedTeamMember(
  t: TestBackend,
  userId: Id<"users">,
  teamId: Id<"teams">,
  extra: { leftAt?: number; role?: Doc<"teamMembers">["role"] } = {},
) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    return ctx.db.insert("teamMembers", {
      teamId,
      userId,
      competitionId: team!.competitionId,
      role: "member",
      joinedAt: 1000,
      createdBy: userId,
      updatedAt: 1000,
      ...extra,
    });
  });
}

function seedSystemRole(t: TestBackend, userId: Id<"users">, role: Doc<"systemRoles">["role"]) {
  return t.run((ctx) =>
    ctx.db.insert("systemRoles", { userId, role, createdBy: userId, updatedAt: 1000 }),
  );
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

function as(t: TestBackend, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

async function refusalOf(promise: Promise<unknown>) {
  const error = await promise.then(
    () => undefined,
    (thrown: unknown) => thrown,
  );
  expect(error).toBeInstanceOf(ConvexError);
  return (error as ConvexError<{ code: string }>).data;
}

// Uploads `count` images as `clerkUserId` through the public upload path and
// returns their storage ids.
async function upload(t: TestBackend, clerkUserId: string, count = 1) {
  const ids: Id<"_storage">[] = [];
  for (let i = 0; i < count; i++) {
    const storageId = await t.run((ctx) =>
      ctx.storage.store(new Blob([new Uint8Array(16)], { type: "image/jpeg" })),
    );
    await as(t, clerkUserId).action(api.evidence.registerUpload, { storageId });
    ids.push(storageId);
  }
  return ids;
}

function objectExists(t: TestBackend, storageId: Id<"_storage">) {
  return t.run(async (ctx) => (await ctx.db.system.get("_storage", storageId)) !== null);
}

function rowsOf<
  Table extends "entries" | "participations" | "evidence" | "notifications" | "ledger",
>(t: TestBackend, table: Table) {
  return t.run((ctx) => ctx.db.query(table).collect());
}

// An `active` Competition with the Team Night Owls: Ana (its Captain), Bia and
// Caio. Dan is on Early Birds; Eva holds nothing in the Competition.
async function seedWorld(
  t: TestBackend,
  {
    status = "active",
    config = NO_CAPS,
  }: { status?: Doc<"competitions">["status"]; config?: Configuration } = {},
) {
  const ownerId = await seedUser(t, "user_owner");
  const competitionId = await seedCompetition(t, ownerId, status, config);
  const teamId = await seedTeam(t, competitionId, ownerId, "Night Owls");
  const anaId = await seedUser(t, "user_ana", "Ana");
  const biaId = await seedUser(t, "user_bia", "Bia");
  const caioId = await seedUser(t, "user_caio", "Caio");
  await seedTeamMember(t, anaId, teamId, { role: "captain" });
  await seedTeamMember(t, biaId, teamId);
  await seedTeamMember(t, caioId, teamId);
  const otherTeamId = await seedTeam(t, competitionId, ownerId, "Early Birds");
  const danId = await seedUser(t, "user_dan", "Dan");
  await seedTeamMember(t, danId, otherTeamId);
  const evaId = await seedUser(t, "user_eva", "Eva");
  return { ownerId, competitionId, teamId, otherTeamId, anaId, biaId, caioId, danId, evaId };
}

const AN_HOUR_AGO = NOW - 60 * 60 * 1000;

async function record(
  t: TestBackend,
  clerkUserId: string,
  competitionId: Id<"competitions">,
  fields: Partial<{
    tier: string;
    occurredAt: number;
    description: string;
    roster: Id<"users">[];
    storageIds: Id<"_storage">[];
  }> = {},
) {
  const storageIds = fields.storageIds ?? (await upload(t, clerkUserId));
  return as(t, clerkUserId).mutation(api.entries.create, {
    ...createArgs(competitionId, storageIds),
    ...fields,
  });
}

// A solo Entry's arguments, recorded an hour ago.
function createArgs(competitionId: Id<"competitions">, storageIds: Id<"_storage">[] = []) {
  return { competitionId, tier: "regular", occurredAt: AN_HOUR_AGO, roster: [], storageIds };
}

describe("entries.create", () => {
  test("a solo Entry is pending on creation, with the creator fulfilled and their Evidence attached", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId } = await seedWorld(t);
    const storageIds = await upload(t, "user_ana", 2);

    const entryId = await record(t, "user_ana", competitionId, {
      description: "  Ran the river loop  ",
      storageIds,
    });

    const [entry] = await rowsOf(t, "entries");
    expect(entry).toMatchObject({
      _id: entryId,
      teamId,
      competitionId,
      tier: "regular",
      occurredAt: AN_HOUR_AGO,
      description: "Ran the river loop",
      status: "pending",
      createdBy: anaId,
    });
    const [participation] = await rowsOf(t, "participations");
    expect(participation).toMatchObject({
      entryId,
      userId: anaId,
      teamId,
      competitionId,
      fulfilledAt: NOW,
    });
    const evidence = await rowsOf(t, "evidence");
    expect(evidence.map((row) => row.storageId)).toEqual(storageIds);
    expect(
      evidence.every(
        (row) =>
          row.owner.kind === "participation" && row.owner.participationId === participation!._id,
      ),
    ).toBe(true);
    // The uploads were consumed.
    expect(await t.run((ctx) => ctx.db.query("pendingUploads").collect())).toEqual([]);
    expect(await rowsOf(t, "notifications")).toEqual([]);
  });
});

describe("entries.create refusals", () => {
  test("refuses a signed-out caller", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    expect(
      await refusalOf(
        t.mutation(api.entries.create, {
          competitionId,
          tier: "regular",
          occurredAt: AN_HOUR_AGO,
          roster: [],
          storageIds: [],
        }),
      ),
    ).toEqual({ code: "unauthenticated" });
  });

  test("refuses anyone without a live stint in the Competition, Reviewers and Admins included", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seedWorld(t);
    const leaverId = await seedUser(t, "user_leaver");
    await seedTeamMember(t, leaverId, teamId, { leftAt: 2000 });
    await seedCompetitionRole(t, await seedUser(t, "user_reviewer"), competitionId, "reviewer");
    await seedSystemRole(t, await seedUser(t, "user_admin"), "admin");

    for (const caller of ["user_eva", "user_leaver", "user_reviewer", "user_admin"]) {
      expect(await refusalOf(record(t, caller, competitionId, { storageIds: [] }))).toEqual({
        code: "forbidden",
      });
    }
  });

  test("refuses a stint on a soft-deleted Team as notFound", async () => {
    const t = testConvex(modules);
    const { ownerId, competitionId } = await seedWorld(t);
    const ghostId = await seedUser(t, "user_ghost");
    await seedTeamMember(
      t,
      ghostId,
      await seedTeam(t, competitionId, ownerId, "Gone", { deletedAt: 1500 }),
    );

    expect(await refusalOf(record(t, "user_ghost", competitionId, { storageIds: [] }))).toEqual({
      code: "notFound",
    });
  });

  test("refuses an ended Competition, then any other status but active, after Authority", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const storageIds = await upload(t, "user_ana");
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "ended" }));

    expect(await refusalOf(record(t, "user_eva", competitionId, { storageIds: [] }))).toEqual({
      code: "forbidden",
    });
    expect(await refusalOf(record(t, "user_ana", competitionId, { storageIds }))).toEqual({
      code: "competitionEnded",
    });
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "registration" }));
    expect(await refusalOf(record(t, "user_ana", competitionId, { storageIds }))).toEqual({
      code: "competitionNotActive",
    });
  });

  test.each([
    ["before the scoring window", STARTS_AT - 1, NOW],
    ["after the scoring window", ENDS_AT + 1, ENDS_AT + 10 * DAY()],
    ["in the future", NOW + 1, NOW],
  ])("refuses an occurredAt %s", async (_, occurredAt, now) => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    vi.setSystemTime(now);

    expect(await refusalOf(record(t, "user_ana", competitionId, { occurredAt }))).toEqual({
      code: "occurredOutsideWindow",
    });
  });

  test("accepts an occurredAt on the window's bounds and at now", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    await record(t, "user_ana", competitionId, { occurredAt: STARTS_AT });
    await record(t, "user_ana", competitionId, { occurredAt: NOW });
    vi.setSystemTime(ENDS_AT + DAY());
    await record(t, "user_ana", competitionId, { occurredAt: ENDS_AT });

    expect(await rowsOf(t, "entries")).toHaveLength(3);
  });

  test("refuses a Tier the Configuration lacks", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    expect(await refusalOf(record(t, "user_ana", competitionId, { tier: "marathon" }))).toEqual({
      code: "unknownTier",
    });
  });

  test("refuses a description over 280 characters once trimmed, and stores a blank one as absent", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    expect(
      await refusalOf(record(t, "user_ana", competitionId, { description: "x".repeat(281) })),
    ).toEqual({
      code: "invalidDescription",
    });
    await record(t, "user_ana", competitionId, { description: `  ${"x".repeat(280)}  ` });
    await record(t, "user_ana", competitionId, { description: "   " });

    const entries = await rowsOf(t, "entries");
    expect(entries.map((entry) => entry.description)).toEqual(["x".repeat(280), undefined]);
  });

  test("refuses a roster pick who is not a live member of the Team", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, danId, evaId } = await seedWorld(t);
    const leaverId = await seedUser(t, "user_leaver");
    await seedTeamMember(t, leaverId, teamId, { leftAt: 2000 });

    for (const pick of [danId, evaId, leaverId]) {
      expect(await refusalOf(record(t, "user_ana", competitionId, { roster: [pick] }))).toEqual({
        code: "notOnTeam",
      });
    }
  });

  test("drops a repeated roster pick, the caller included", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId } = await seedWorld(t);

    await record(t, "user_ana", competitionId, { roster: [biaId, anaId, biaId] });

    expect((await rowsOf(t, "participations")).map((p) => p.userId)).toEqual([anaId, biaId]);
  });

  test.each([0, 6])("refuses %i images with the Configuration's bounds", async (count) => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const storageIds = await upload(t, "user_ana", count);

    expect(await refusalOf(record(t, "user_ana", competitionId, { storageIds }))).toEqual({
      code: "invalidEvidenceCount",
      min: 1,
      max: 5,
    });
  });

  test("refuses a storage id that is not one of the caller's registered uploads", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const [biasUpload] = await upload(t, "user_bia");

    expect(
      await refusalOf(record(t, "user_ana", competitionId, { storageIds: [biasUpload!] })),
    ).toEqual({
      code: "invalidUpload",
    });
    expect(await rowsOf(t, "entries")).toEqual([]);
  });

  test("checks occurredAt, Tier, description, roster, Evidence count, Caps, then uploads, in that order", async () => {
    const t = testConvex(modules);
    const { competitionId, biaId, danId } = await seedWorld(t, {
      config: { ...NO_CAPS, caps: [{ scope: "user", window: "day", max: 1, counts: "all" }] },
    });
    await record(t, "user_bia", competitionId);
    const unregistered = await t.run((ctx) =>
      ctx.storage.store(new Blob(["x"], { type: "image/jpeg" })),
    );

    const steps: [string, Parameters<typeof record>[3]][] = [
      ["occurredOutsideWindow", { occurredAt: AN_HOUR_AGO }],
      ["unknownTier", { tier: "regular" }],
      ["invalidDescription", { description: "Fine" }],
      ["notOnTeam", { roster: [biaId] }],
      ["invalidEvidenceCount", { storageIds: [unregistered] }],
      ["capReached", { roster: [] }],
      ["invalidUpload", {}],
    ];
    let fields: Parameters<typeof record>[3] = {
      occurredAt: NOW + 1,
      tier: "marathon",
      description: "x".repeat(281),
      roster: [danId],
      storageIds: [],
    };
    for (const [code, fix] of steps) {
      expect((await refusalOf(record(t, "user_ana", competitionId, fields))).code).toBe(code);
      fields = { ...fields, ...fix };
    }
    expect(await rowsOf(t, "entries")).toHaveLength(1);
  });
});

describe("entries.create Caps", () => {
  const USER_DAY = { scope: "user", window: "day", max: 1, counts: "all" } as const;
  const TEAM_GROUP_WEEK = { scope: "team", window: "week", max: 1, counts: "group" } as const;
  // Lisbon keeps UTC in November: NOW falls on Friday 2023-11-17, in the ISO
  // week that starts on Monday 2023-11-13.
  const DAY_START = Date.UTC(2023, 10, 17);
  const WEEK_START = Date.UTC(2023, 10, 13);

  test("a user-scope day Cap names the roster member it caught and the day", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId } = await seedWorld(t, {
      config: { ...NO_CAPS, caps: [USER_DAY] },
    });
    await record(t, "user_ana", competitionId);

    expect(await refusalOf(record(t, "user_bia", competitionId, { roster: [anaId] }))).toEqual({
      code: "capReached",
      cap: USER_DAY,
      userId: anaId,
      windowStart: DAY_START,
    });
    // Another day is a fresh allowance.
    await record(t, "user_ana", competitionId, { occurredAt: AN_HOUR_AGO - DAY() });
    expect(await rowsOf(t, "entries")).toHaveLength(2);
  });

  test("a user-scope Cap counts the member's Entries on a Team they have since left", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, otherTeamId, biaId } = await seedWorld(t, {
      config: { ...NO_CAPS, caps: [USER_DAY] },
    });
    await record(t, "user_bia", competitionId);
    await t.run(async (ctx) => {
      const stints = await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", teamId))
        .collect();
      await ctx.db.patch(stints.find((m) => m.userId === biaId)!._id, { leftAt: 3000 });
    });
    await seedTeamMember(t, biaId, otherTeamId);

    expect(await refusalOf(record(t, "user_bia", competitionId))).toMatchObject({
      code: "capReached",
      userId: biaId,
    });
  });

  test("rejected and deleted Entries do not count", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t, { config: { ...NO_CAPS, caps: [USER_DAY] } });
    const first = await record(t, "user_ana", competitionId);
    await t.run((ctx) => ctx.db.patch(first, { status: "rejected" }));
    const second = await record(t, "user_ana", competitionId);
    await t.run((ctx) => ctx.db.patch(second, { status: "deleted" }));

    await record(t, "user_ana", competitionId);
    expect(await rowsOf(t, "entries")).toHaveLength(3);
  });

  test("a team-scope group week Cap counts declared group Entries and lets a solo one through", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId } = await seedWorld(t, {
      config: { ...NO_CAPS, caps: [TEAM_GROUP_WEEK] },
    });
    // Two declared members meet the 2026 count rule: group, though unfulfilled.
    await record(t, "user_ana", competitionId, { roster: [biaId], occurredAt: STARTS_AT });

    expect(await refusalOf(record(t, "user_caio", competitionId, { roster: [anaId] }))).toEqual({
      code: "capReached",
      cap: TEAM_GROUP_WEEK,
      windowStart: WEEK_START,
    });
    await record(t, "user_caio", competitionId);
    // The next ISO week is a fresh allowance.
    vi.setSystemTime(ENDS_AT);
    await record(t, "user_caio", competitionId, {
      roster: [anaId],
      occurredAt: WEEK_START + 7 * DAY(),
    });
    expect(await rowsOf(t, "entries")).toHaveLength(3);
  });

  test("an approved Entry counts as group by its Basis", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId } = await seedWorld(t, {
      config: {
        ...NO_CAPS,
        caps: [TEAM_GROUP_WEEK],
        review: { entries: "auto", missionClaims: "manual" },
      },
    });
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId] });
    await as(t, "user_bia").mutation(api.entries.fulfil, {
      entryId,
      storageIds: await upload(t, "user_bia"),
    });
    // Tighten the rule: two declared members are no longer group, but the
    // approved Entry's Basis says it was.
    await t.run(async (ctx) => {
      const { config } = (await ctx.db.get(competitionId))!;
      await ctx.db.patch(competitionId, {
        config: { ...config, scoring: { ...config.scoring, groupRule: { kind: "count", min: 3 } } },
      });
    });

    expect(
      await refusalOf(record(t, "user_caio", competitionId, { roster: [anaId, biaId] })),
    ).toMatchObject({
      code: "capReached",
      cap: TEAM_GROUP_WEEK,
    });
  });
});

const AUTO: Configuration = { ...NO_CAPS, review: { entries: "auto", missionClaims: "manual" } };

function fulfil(
  t: TestBackend,
  clerkUserId: string,
  entryId: Id<"entries">,
  storageIds: Id<"_storage">[],
) {
  return as(t, clerkUserId).mutation(api.entries.fulfil, { entryId, storageIds });
}

function entryOf(t: TestBackend, entryId: Id<"entries">) {
  return t.run(async (ctx) => (await ctx.db.get(entryId))!);
}

describe("Fulfilment", () => {
  test("a multi-member Entry asks the others to fulfil and stays incomplete until the last one does", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId, biaId, caioId } = await seedWorld(t);

    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });

    expect((await entryOf(t, entryId)).status).toBe("incomplete");
    const requests = await rowsOf(t, "notifications");
    expect(requests.map((row) => row.userId)).toEqual([biaId, caioId]);
    for (const row of requests) {
      expect(row).toMatchObject({
        competitionId,
        actorId: anaId,
        event: { kind: "participationRequested", entryId, teamId },
      });
    }

    await fulfil(t, "user_bia", entryId, await upload(t, "user_bia"));
    expect((await entryOf(t, entryId)).status).toBe("incomplete");

    await fulfil(t, "user_caio", entryId, await upload(t, "user_caio", 3));
    expect((await entryOf(t, entryId)).status).toBe("pending");
    const participations = await rowsOf(t, "participations");
    expect(participations.every((p) => p.fulfilledAt === NOW)).toBe(true);
    expect(await rowsOf(t, "evidence")).toHaveLength(5);
    expect(await rowsOf(t, "ledger")).toEqual([]);
  });

  test("a later call replaces the Evidence, deleting the old objects and keeping the fulfilment", async () => {
    const t = testConvex(modules);
    const { competitionId, biaId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId] });
    const first = await upload(t, "user_bia", 2);
    await fulfil(t, "user_bia", entryId, first);
    vi.setSystemTime(NOW + 1000);

    const second = await upload(t, "user_bia");
    await fulfil(t, "user_bia", entryId, second);

    for (const storageId of first) expect(await objectExists(t, storageId)).toBe(false);
    expect(await objectExists(t, second[0]!)).toBe(true);
    const participation = (await rowsOf(t, "participations")).find((p) => p.userId === biaId)!;
    expect(participation.fulfilledAt).toBe(NOW);
    const evidence = (await rowsOf(t, "evidence")).filter(
      (row) =>
        row.owner.kind === "participation" && row.owner.participationId === participation._id,
    );
    expect(evidence.map((row) => row.storageId)).toEqual(second);
    expect((await entryOf(t, entryId)).status).toBe("pending");
  });

  test("the creator replaces their own Evidence on a pending Entry", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const [original] = await upload(t, "user_ana");
    const entryId = await record(t, "user_ana", competitionId, { storageIds: [original!] });

    await fulfil(t, "user_ana", entryId, await upload(t, "user_ana"));

    expect(await objectExists(t, original!)).toBe(false);
    expect((await entryOf(t, entryId)).status).toBe("pending");
  });

  test("refuses anyone who cannot see the Entry as notFound, and a viewer without a Participation as forbidden", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId);

    expect(await refusalOf(fulfil(t, "user_dan", entryId, []))).toEqual({ code: "notFound" });
    expect(await refusalOf(fulfil(t, "user_eva", entryId, []))).toEqual({ code: "notFound" });
    expect(await refusalOf(fulfil(t, "user_bia", entryId, []))).toEqual({ code: "forbidden" });
    expect(await refusalOf(t.mutation(api.entries.fulfil, { entryId, storageIds: [] }))).toEqual({
      code: "unauthenticated",
    });
  });

  test("refuses a deleted Entry as notFound", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId);
    await t.run((ctx) => ctx.db.patch(entryId, { status: "deleted" }));

    expect(await refusalOf(fulfil(t, "user_ana", entryId, []))).toEqual({ code: "notFound" });
  });

  test("refuses an ended Competition, then any other status but active", async () => {
    const t = testConvex(modules);
    const { competitionId, biaId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId] });
    const storageIds = await upload(t, "user_bia");

    await t.run((ctx) => ctx.db.patch(competitionId, { status: "ended" }));
    expect(await refusalOf(fulfil(t, "user_bia", entryId, storageIds))).toEqual({
      code: "competitionEnded",
    });
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "registration" }));
    expect(await refusalOf(fulfil(t, "user_bia", entryId, storageIds))).toEqual({
      code: "competitionNotActive",
    });
  });

  test.each(["approved", "rejected"] as const)(
    "refuses a %s Entry as invalidTransition",
    async (status) => {
      const t = testConvex(modules);
      const { competitionId } = await seedWorld(t);
      const entryId = await record(t, "user_ana", competitionId);
      await t.run((ctx) => ctx.db.patch(entryId, { status }));

      expect(await refusalOf(fulfil(t, "user_ana", entryId, await upload(t, "user_ana")))).toEqual({
        code: "invalidTransition",
      });
    },
  );

  test("refuses an Evidence count outside the bounds, then a storage id that is not the caller's upload", async () => {
    const t = testConvex(modules);
    const { competitionId, biaId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId] });

    expect(await refusalOf(fulfil(t, "user_bia", entryId, []))).toEqual({
      code: "invalidEvidenceCount",
      min: 1,
      max: 5,
    });
    expect(
      await refusalOf(fulfil(t, "user_bia", entryId, await upload(t, "user_bia", 6))),
    ).toMatchObject({
      code: "invalidEvidenceCount",
    });
    expect(await refusalOf(fulfil(t, "user_bia", entryId, await upload(t, "user_ana")))).toEqual({
      code: "invalidUpload",
    });
    const participation = (await rowsOf(t, "participations")).find((p) => p.userId === biaId)!;
    expect(participation.fulfilledAt).toBeUndefined();
  });
});

describe("auto review", () => {
  test("a solo Entry is approved on creation, with its Ledger rows and entryApproved in the same mutation", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId } = await seedWorld(t, { config: AUTO });

    const entryId = await record(t, "user_ana", competitionId);

    const entry = await entryOf(t, entryId);
    expect(entry).toMatchObject({ status: "approved", reviewedAt: NOW });
    expect(entry.reviewedBy).toBeUndefined();
    const [participation] = await rowsOf(t, "participations");
    expect(await rowsOf(t, "ledger")).toEqual([
      expect.objectContaining({
        competitionId,
        teamId,
        userId: anaId,
        amount: 2,
        source: { kind: "entry", entryId, participationId: participation!._id },
        basis: {
          configVersion: 1,
          tierKey: "regular",
          tierPoints: 2,
          groupQualified: false,
          fulfilledCount: 1,
          teamSize: 3,
          shareIndex: 0,
        },
        occurredAt: AN_HOUR_AGO,
        createdBy: anaId,
      }),
    ]);
    const [approved] = await rowsOf(t, "notifications");
    expect(approved).toMatchObject({
      userId: anaId,
      competitionId,
      event: {
        kind: "entryApproved",
        entryId,
        teamId,
        amount: 2,
        teamAmount: 2,
        groupQualified: false,
      },
    });
    expect(approved!.actorId).toBeUndefined();
  });

  test("the last fulfilment approves a group Entry, crediting the member who triggered it and telling every member", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId, caioId } = await seedWorld(t, { config: AUTO });
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    await fulfil(t, "user_bia", entryId, await upload(t, "user_bia"));
    expect((await entryOf(t, entryId)).status).toBe("incomplete");

    await fulfil(t, "user_caio", entryId, await upload(t, "user_caio"));

    expect((await entryOf(t, entryId)).status).toBe("approved");
    const ledger = await rowsOf(t, "ledger");
    // 20 group points split three ways by largest remainder, roster order.
    expect(ledger.map((row) => [row.userId, row.amount])).toEqual([
      [anaId, 7],
      [biaId, 7],
      [caioId, 6],
    ]);
    expect(ledger.every((row) => row.createdBy === caioId)).toBe(true);
    const approvals = (await rowsOf(t, "notifications")).filter(
      (row) => row.event.kind === "entryApproved",
    );
    expect(approvals.map((row) => [row.userId, row.event])).toEqual([
      [anaId, expect.objectContaining({ amount: 7, teamAmount: 20, groupQualified: true })],
      [biaId, expect.objectContaining({ amount: 7, teamAmount: 20, groupQualified: true })],
      [caioId, expect.objectContaining({ amount: 6, teamAmount: 20, groupQualified: true })],
    ]);
    expect(approvals.every((row) => row.actorId === undefined)).toBe(true);
  });
});

describe("entries.get", () => {
  async function seedEntry(t: TestBackend) {
    const world = await seedWorld(t);
    const entryId = await record(t, "user_ana", world.competitionId, {
      roster: [world.biaId],
      description: "River loop",
    });
    const reviewerId = await seedUser(t, "user_reviewer");
    await seedCompetitionRole(t, reviewerId, world.competitionId, "reviewer");
    await seedSystemRole(t, await seedUser(t, "user_admin"), "admin");
    return { ...world, entryId, reviewerId };
  }

  function get(t: TestBackend, clerkUserId: string, entryId: Id<"entries">) {
    return as(t, clerkUserId).query(api.entries.get, { entryId });
  }

  test("a Team member sees the Entry, its roster with fulfilled marks and every Participation's Evidence", async () => {
    const t = testConvex(modules);
    const { entryId, teamId, competitionId, anaId, biaId } = await seedEntry(t);
    const evidenceIds = (await rowsOf(t, "evidence")).map((row) => row._id);

    const view = await get(t, "user_caio", entryId);

    expect(view).toMatchObject({
      entryId,
      teamId,
      competitionId,
      tier: "regular",
      tierLabel: "Regular",
      occurredAt: AN_HOUR_AGO,
      timezone: "Europe/Lisbon",
      description: "River loop",
      status: "incomplete",
      createdBy: anaId,
      canEdit: false,
      canWithdraw: false,
      canFulfil: false,
      canApprove: false,
      canReject: false,
    });
    expect(view.participations).toEqual([
      expect.objectContaining({
        userId: anaId,
        user: { displayName: "Ana" },
        fulfilled: true,
        evidenceIds,
      }),
      expect.objectContaining({
        userId: biaId,
        user: { displayName: "Bia" },
        fulfilled: false,
        evidenceIds: [],
      }),
    ]);
    expect(view.preview).toBeUndefined();
  });

  test("tells the creator, the Captain and roster members what they may do", async () => {
    const t = testConvex(modules);
    const { competitionId, caioId } = await seedWorld(t);
    // Bia records with Caio; Ana is the Captain.
    const entryId = await record(t, "user_bia", competitionId, { roster: [caioId] });

    expect(await get(t, "user_bia", entryId)).toMatchObject({
      canEdit: true,
      canWithdraw: false,
      canFulfil: true,
    });
    expect(await get(t, "user_ana", entryId)).toMatchObject({
      canEdit: true,
      canWithdraw: false,
      canFulfil: false,
    });
    expect(await get(t, "user_caio", entryId)).toMatchObject({
      canEdit: false,
      canWithdraw: true,
      canFulfil: true,
    });

    // Once Caio has fulfilled, only replacing his Evidence is left to him.
    await fulfil(t, "user_caio", entryId, await upload(t, "user_caio"));
    expect(await get(t, "user_caio", entryId)).toMatchObject({
      canWithdraw: false,
      canFulfil: true,
    });

    // Nothing is editable once the Competition has ended.
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "ended" }));
    expect(await get(t, "user_bia", entryId)).toMatchObject({ canEdit: false, canFulfil: false });
  });

  test("a Reviewer off the Team sees every status with Evidence, may review it, and gets the award preview", async () => {
    const t = testConvex(modules);
    const { entryId } = await seedEntry(t);
    await fulfil(t, "user_bia", entryId, await upload(t, "user_bia"));

    const view = await get(t, "user_reviewer", entryId);

    expect(view).toMatchObject({
      status: "pending",
      canApprove: true,
      canReject: true,
      canEdit: false,
      canFulfil: false,
    });
    expect(view.participations.every((p) => p.evidenceIds?.length === 1)).toBe(true);
    // Two of three fulfilled meet the 2026 count rule.
    expect(view.preview).toEqual({
      points: 20,
      tierPoints: 20,
      groupQualified: true,
      fulfilledCount: 2,
      teamSize: 3,
    });
    expect(await get(t, "user_admin", entryId)).toMatchObject({
      canApprove: true,
      canReject: true,
    });
  });

  test("tells a Reviewer which review each status allows", async () => {
    const t = testConvex(modules);
    const { entryId, competitionId } = await seedEntry(t);
    const review = async () => {
      const { canApprove, canReject } = await get(t, "user_reviewer", entryId);
      return { canApprove, canReject };
    };

    // Incomplete: nothing to review yet.
    expect(await review()).toEqual({ canApprove: false, canReject: false });
    await t.run((ctx) => ctx.db.patch(entryId, { status: "approved" }));
    expect(await review()).toEqual({ canApprove: false, canReject: true });
    await t.run((ctx) => ctx.db.patch(entryId, { status: "rejected" }));
    expect(await review()).toEqual({ canApprove: true, canReject: false });
    // Nothing is reviewable once the Competition has ended.
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "ended" }));
    expect(await review()).toEqual({ canApprove: false, canReject: false });
  });

  test("a Reviewer on the Team sees it as a member, without review", async () => {
    const t = testConvex(modules);
    const { entryId, competitionId, caioId } = await seedEntry(t);
    await seedCompetitionRole(t, caioId, competitionId, "reviewer");

    const view = await get(t, "user_caio", entryId);
    expect(view).toMatchObject({ canApprove: false, canReject: false });
    expect(view.preview).toBeUndefined();
  });

  test("an unapproved Entry is notFound to anyone else", async () => {
    const t = testConvex(modules);
    const { entryId } = await seedEntry(t);

    expect(await refusalOf(get(t, "user_dan", entryId))).toEqual({ code: "notFound" });
    expect(await refusalOf(get(t, "user_eva", entryId))).toEqual({ code: "notFound" });
    expect(await refusalOf(t.query(api.entries.get, { entryId }))).toEqual({
      code: "unauthenticated",
    });
  });

  test("an approved Entry is readable by any signed-in User, without Evidence unless they hold viewEvidence", async () => {
    const t = testConvex(modules);
    const { entryId } = await seedEntry(t);
    await t.run((ctx) => ctx.db.patch(entryId, { status: "approved" }));

    for (const caller of ["user_dan", "user_eva"]) {
      const view = await get(t, caller, entryId);
      expect(view.status).toBe("approved");
      expect(view.participations.every((p) => p.evidenceIds === undefined)).toBe(true);
    }
    expect((await get(t, "user_caio", entryId)).participations[0]!.evidenceIds).toHaveLength(1);
  });

  test("a deleted Entry is notFound to everyone", async () => {
    const t = testConvex(modules);
    const { entryId } = await seedEntry(t);
    await t.run((ctx) => ctx.db.patch(entryId, { status: "deleted" }));

    for (const caller of ["user_ana", "user_reviewer", "user_admin"]) {
      expect(await refusalOf(get(t, caller, entryId))).toEqual({ code: "notFound" });
    }
  });
});

describe("entries.listForTeam", () => {
  type Filter = "all" | "needsMe" | "incomplete" | "pending" | "approved" | "rejected";

  function list(
    t: TestBackend,
    clerkUserId: string,
    competitionId: Id<"competitions">,
    filter: Filter,
    limit = 20,
  ) {
    return as(t, clerkUserId).query(api.entries.listForTeam, { competitionId, filter, limit });
  }

  // Night Owls' Entries, an hour apart, oldest first: a solo pending one by
  // Ana, one with Bia unfulfilled, an approved one, a rejected one and a
  // deleted one; Early Birds have one of their own.
  async function seedEntries(t: TestBackend) {
    const world = await seedWorld(t);
    const { competitionId, biaId, caioId } = world;
    const at = (hours: number) => NOW - hours * 60 * 60 * 1000;
    const pending = await record(t, "user_ana", competitionId, { occurredAt: at(5) });
    const needsBia = await record(t, "user_caio", competitionId, {
      occurredAt: at(4),
      roster: [biaId],
    });
    const approved = await record(t, "user_ana", competitionId, { occurredAt: at(3) });
    const rejected = await record(t, "user_bia", competitionId, {
      occurredAt: at(2),
      roster: [caioId],
    });
    const deleted = await record(t, "user_ana", competitionId, {
      occurredAt: at(1),
      roster: [biaId],
    });
    await t.run(async (ctx) => {
      await ctx.db.patch(approved, { status: "approved" });
      await ctx.db.patch(rejected, { status: "rejected", rejectionReason: "Blurry photo" });
      await ctx.db.patch(deleted, { status: "deleted" });
    });
    await record(t, "user_dan", competitionId, { occurredAt: at(1) });
    return { ...world, pending, needsBia, approved, rejected, deleted };
  }

  test("lists the viewer's Team's Entries newest occurredAt first, leaving out deleted ones", async () => {
    const t = testConvex(modules);
    const { competitionId, pending, needsBia, approved, rejected, caioId, biaId } =
      await seedEntries(t);

    const { rows, hasMore } = await list(t, "user_ana", competitionId, "all");

    expect(rows.map((row) => row.entryId)).toEqual([rejected, approved, needsBia, pending]);
    expect(hasMore).toBe(false);
    expect(rows[0]).toEqual({
      entryId: rejected,
      tier: "regular",
      tierLabel: "Regular",
      occurredAt: NOW - 2 * 60 * 60 * 1000,
      status: "rejected",
      rejectionReason: "Blurry photo",
      roster: [
        { userId: biaId, user: { displayName: "Bia" }, fulfilled: true },
        { userId: caioId, user: { displayName: "Caio" }, fulfilled: false },
      ],
    });
  });

  test.each([
    ["incomplete", ["needsBia"]],
    ["pending", ["pending"]],
    ["approved", ["approved"]],
    ["rejected", ["rejected"]],
  ] as const)("filters by %s", async (filter, expected) => {
    const t = testConvex(modules);
    const seeded = await seedEntries(t);

    const { rows } = await list(t, "user_ana", seeded.competitionId, filter);
    expect(rows.map((row) => row.entryId)).toEqual(expected.map((key) => seeded[key]));
  });

  test("needsMe lists the open Entries waiting on the viewer's own Fulfilment", async () => {
    const t = testConvex(modules);
    const { competitionId, needsBia } = await seedEntries(t);

    expect(
      (await list(t, "user_bia", competitionId, "needsMe")).rows.map((row) => row.entryId),
    ).toEqual([needsBia]);
    expect((await list(t, "user_ana", competitionId, "needsMe")).rows).toEqual([]);
  });

  test("returns at most limit rows and reports whether more remain", async () => {
    const t = testConvex(modules);
    const { competitionId, rejected, approved, needsBia, pending } = await seedEntries(t);

    expect(await list(t, "user_ana", competitionId, "all", 2)).toMatchObject({
      rows: [{ entryId: rejected }, { entryId: approved }],
      hasMore: true,
    });
    expect(await list(t, "user_ana", competitionId, "all", 4)).toMatchObject({ hasMore: false });
    expect(
      (await list(t, "user_ana", competitionId, "all", 4)).rows.map((row) => row.entryId),
    ).toEqual([rejected, approved, needsBia, pending]);
  });

  test("refuses a viewer with no live Team in the Competition", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    await seedCompetitionRole(t, await seedUser(t, "user_reviewer"), competitionId, "reviewer");

    expect(await refusalOf(list(t, "user_eva", competitionId, "all"))).toEqual({
      code: "forbidden",
    });
    expect(await refusalOf(list(t, "user_reviewer", competitionId, "all"))).toEqual({
      code: "forbidden",
    });
    expect(
      await refusalOf(t.query(api.entries.listForTeam, { competitionId, filter: "all", limit: 5 })),
    ).toEqual({
      code: "unauthenticated",
    });
  });
});

describe("entries.formOptions", () => {
  test("gives any signed-in User the Competition's Tiers in order and its Evidence bounds", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    expect(await as(t, "user_eva").query(api.entries.formOptions, { competitionId })).toEqual({
      tiers: [
        { key: "regular", label: "Regular" },
        { key: "urbanSports", label: "Urban Sports" },
      ],
      evidencePerParticipation: { min: 1, max: 5 },
    });
  });

  test("refuses a signed-out caller, and an unknown Competition", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    await t.run((ctx) => ctx.db.delete("competitions", competitionId));

    expect(await refusalOf(t.query(api.entries.formOptions, { competitionId }))).toEqual({
      code: "unauthenticated",
    });
    expect(
      await refusalOf(as(t, "user_eva").query(api.entries.formOptions, { competitionId })),
    ).toEqual({
      code: "notFound",
    });
  });
});

// ── Edits ────────────────────────────────────────────────────────────────────

describe("entries.update", () => {
  test("the creator changes the Tier, description and occurredAt of an open Entry, silently", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId, { description: "Old" });

    await as(t, "user_ana").mutation(api.entries.update, {
      entryId,
      tier: "urbanSports",
      description: "  Swam the bay  ",
      occurredAt: AN_HOUR_AGO - DAY(),
    });

    expect(await entryOf(t, entryId)).toMatchObject({
      tier: "urbanSports",
      description: "Swam the bay",
      occurredAt: AN_HOUR_AGO - DAY(),
      status: "pending",
    });
    expect(await rowsOf(t, "notifications")).toEqual([]);
  });

  test("leaves the fields it is not given alone, and clears a blank description", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId, { description: "Old" });

    await as(t, "user_ana").mutation(api.entries.update, { entryId, description: "   " });

    const entry = await entryOf(t, entryId);
    expect(entry).toMatchObject({ tier: "regular", occurredAt: AN_HOUR_AGO });
    expect(entry.description).toBeUndefined();
  });

  test("the creator, the Captain and an Admin may edit; another member is forbidden, anyone off the Team notFound", async () => {
    const t = testConvex(modules);
    const { competitionId, caioId } = await seedWorld(t);
    await seedSystemRole(t, await seedUser(t, "user_admin"), "admin");
    await seedCompetitionRole(t, await seedUser(t, "user_reviewer"), competitionId, "reviewer");
    // Bia records with Caio; Ana is the Captain.
    const entryId = await record(t, "user_bia", competitionId, { roster: [caioId] });
    const edit = (clerkUserId: string, description: string) =>
      as(t, clerkUserId).mutation(api.entries.update, { entryId, description });

    await edit("user_bia", "by the creator");
    await edit("user_ana", "by the Captain");
    await edit("user_admin", "by an Admin");
    expect((await entryOf(t, entryId)).description).toBe("by an Admin");
    expect(await as(t, "user_admin").query(api.entries.get, { entryId })).toMatchObject({
      canEdit: true,
    });

    expect(await refusalOf(edit("user_caio", "x"))).toEqual({ code: "forbidden" });
    expect(await refusalOf(edit("user_reviewer", "x"))).toEqual({ code: "forbidden" });
    expect(await refusalOf(edit("user_dan", "x"))).toEqual({ code: "notFound" });
    expect(await refusalOf(edit("user_eva", "x"))).toEqual({ code: "notFound" });
    expect(await refusalOf(t.mutation(api.entries.update, { entryId, description: "x" }))).toEqual({
      code: "unauthenticated",
    });
  });

  test("refuses an ended Competition, then any other status but active, then a reviewed Entry", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId);
    const edit = () =>
      as(t, "user_ana").mutation(api.entries.update, { entryId, description: "x" });

    await t.run((ctx) => ctx.db.patch(entryId, { status: "approved" }));
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "ended" }));
    expect(await refusalOf(edit())).toEqual({ code: "competitionEnded" });
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "registration" }));
    expect(await refusalOf(edit())).toEqual({ code: "competitionNotActive" });
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "active" }));
    expect(await refusalOf(edit())).toEqual({ code: "invalidTransition" });
    await t.run((ctx) => ctx.db.patch(entryId, { status: "rejected" }));
    expect(await refusalOf(edit())).toEqual({ code: "invalidTransition" });
    await t.run((ctx) => ctx.db.patch(entryId, { status: "deleted" }));
    expect(await refusalOf(edit())).toEqual({ code: "notFound" });
  });

  test.each([
    ["before the window", STARTS_AT - 1],
    ["in the future", NOW + 1],
  ])("refuses an occurredAt %s", async (_, occurredAt) => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId);

    expect(
      await refusalOf(as(t, "user_ana").mutation(api.entries.update, { entryId, occurredAt })),
    ).toEqual({
      code: "occurredOutsideWindow",
    });
  });

  test("refuses an unknown Tier and a description over 280 characters", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId);
    const edit = (fields: { tier?: string; description?: string }) =>
      as(t, "user_ana").mutation(api.entries.update, { entryId, ...fields });

    expect(await refusalOf(edit({ tier: "legendary" }))).toEqual({ code: "unknownTier" });
    expect(await refusalOf(edit({ description: "x".repeat(281) }))).toEqual({
      code: "invalidDescription",
    });
    expect((await entryOf(t, entryId)).tier).toBe("regular");
  });

  test("checks Caps again when occurredAt moves, leaving the Entry itself out of the count", async () => {
    const t = testConvex(modules);
    const USER_DAY = { scope: "user", window: "day", max: 1, counts: "all" } as const;
    const { competitionId, anaId } = await seedWorld(t, {
      config: { ...NO_CAPS, caps: [USER_DAY] },
    });
    await record(t, "user_ana", competitionId, { occurredAt: AN_HOUR_AGO - DAY() });
    const today = await record(t, "user_ana", competitionId);
    const move = (occurredAt: number) =>
      as(t, "user_ana").mutation(api.entries.update, { entryId: today, occurredAt });

    // Moving within its own day does not count the Entry against itself.
    await move(AN_HOUR_AGO - 60_000);
    expect(await refusalOf(move(AN_HOUR_AGO - DAY()))).toEqual({
      code: "capReached",
      cap: USER_DAY,
      userId: anaId,
      windowStart: Date.UTC(2023, 10, 16),
    });
    expect((await entryOf(t, today)).occurredAt).toBe(AN_HOUR_AGO - 60_000);
  });
});

describe("entries.addMembers", () => {
  function add(
    t: TestBackend,
    clerkUserId: string,
    entryId: Id<"entries">,
    userIds: Id<"users">[],
  ) {
    return as(t, clerkUserId).mutation(api.entries.addMembers, { entryId, userIds });
  }

  test("adds unfulfilled members in order, asks each to fulfil, and sends a pending Entry back to incomplete", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId, biaId, caioId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId);
    expect((await entryOf(t, entryId)).status).toBe("pending");

    // A repeat, and a member already on the roster, are dropped.
    await add(t, "user_ana", entryId, [caioId, biaId, caioId, anaId]);

    expect((await entryOf(t, entryId)).status).toBe("incomplete");
    const participations = await rowsOf(t, "participations");
    expect(participations.map((p) => [p.userId, p.fulfilledAt])).toEqual([
      [anaId, NOW],
      [caioId, undefined],
      [biaId, undefined],
    ]);
    expect(participations[1]).toMatchObject({ entryId, teamId, competitionId, createdBy: anaId });
    const notifications = await rowsOf(t, "notifications");
    expect(notifications.map((row) => [row.userId, row.actorId, row.event])).toEqual([
      [caioId, anaId, { kind: "participationRequested", entryId, teamId }],
      [biaId, anaId, { kind: "participationRequested", entryId, teamId }],
    ]);
  });

  test("the creator, the Captain and an Admin may add; another member is forbidden, anyone off the Team notFound", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, caioId } = await seedWorld(t);
    await seedSystemRole(t, await seedUser(t, "user_admin"), "admin");
    const entryId = await record(t, "user_bia", competitionId);

    expect(await refusalOf(add(t, "user_caio", entryId, [caioId]))).toEqual({ code: "forbidden" });
    expect(await refusalOf(add(t, "user_dan", entryId, [caioId]))).toEqual({ code: "notFound" });
    expect(await refusalOf(add(t, "user_eva", entryId, [caioId]))).toEqual({ code: "notFound" });
    await add(t, "user_ana", entryId, [caioId]);
    await add(t, "user_admin", entryId, [anaId]);
    expect((await rowsOf(t, "participations")).map((p) => p.userId)).toHaveLength(3);
  });

  test("refuses a pick who is not a live member of the Team, writing nothing", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, biaId, caioId, danId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId);
    await t.run(async (ctx) => {
      const stints = await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", teamId))
        .collect();
      await ctx.db.patch(stints.find((m) => m.userId === caioId)!._id, { leftAt: 3000 });
    });

    expect(await refusalOf(add(t, "user_ana", entryId, [biaId, danId]))).toEqual({
      code: "notOnTeam",
    });
    expect(await refusalOf(add(t, "user_ana", entryId, [caioId]))).toEqual({ code: "notOnTeam" });
    expect(await rowsOf(t, "participations")).toHaveLength(1);
    expect((await entryOf(t, entryId)).status).toBe("pending");
  });

  test("checks Caps with the added members on the roster", async () => {
    const t = testConvex(modules);
    const USER_DAY = { scope: "user", window: "day", max: 1, counts: "all" } as const;
    const { competitionId, biaId } = await seedWorld(t, {
      config: { ...NO_CAPS, caps: [USER_DAY] },
    });
    await record(t, "user_bia", competitionId);
    const entryId = await record(t, "user_ana", competitionId);

    expect(await refusalOf(add(t, "user_ana", entryId, [biaId]))).toEqual({
      code: "capReached",
      cap: USER_DAY,
      userId: biaId,
      windowStart: Date.UTC(2023, 10, 17),
    });
    expect(await rowsOf(t, "notifications")).toEqual([]);
  });

  test.each(["approved", "rejected"] as const)(
    "refuses a %s Entry as invalidTransition",
    async (status) => {
      const t = testConvex(modules);
      const { competitionId, biaId } = await seedWorld(t);
      const entryId = await record(t, "user_ana", competitionId);
      await t.run((ctx) => ctx.db.patch(entryId, { status }));

      expect(await refusalOf(add(t, "user_ana", entryId, [biaId]))).toEqual({
        code: "invalidTransition",
      });
    },
  );
});

describe("entries.removeMember", () => {
  function removeMember(
    t: TestBackend,
    clerkUserId: string,
    entryId: Id<"entries">,
    userId: Id<"users">,
  ) {
    return as(t, clerkUserId).mutation(api.entries.removeMember, { entryId, userId });
  }

  test("deletes the Participation, its Evidence and stored images, silently", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId, caioId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    const biaImages = await upload(t, "user_bia", 2);
    await fulfil(t, "user_bia", entryId, biaImages);
    const before = (await rowsOf(t, "notifications")).length;

    await removeMember(t, "user_ana", entryId, biaId);

    expect((await rowsOf(t, "participations")).map((p) => p.userId)).toEqual([anaId, caioId]);
    expect(await rowsOf(t, "evidence")).toHaveLength(1);
    for (const storageId of biaImages) expect(await objectExists(t, storageId)).toBe(false);
    expect((await entryOf(t, entryId)).status).toBe("incomplete");
    expect(await rowsOf(t, "notifications")).toHaveLength(before);
  });

  test("removing the last unfulfilled member makes the Entry pending", async () => {
    const t = testConvex(modules);
    const { competitionId, biaId, caioId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    await fulfil(t, "user_bia", entryId, await upload(t, "user_bia"));

    await removeMember(t, "user_ana", entryId, caioId);

    expect((await entryOf(t, entryId)).status).toBe("pending");
  });

  test("under auto review, removing the last unfulfilled member approves the Entry, credited to the remover", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId, caioId } = await seedWorld(t, { config: AUTO });
    const entryId = await record(t, "user_bia", competitionId, { roster: [caioId] });

    // Ana, the Captain, removes Caio from Bia's Entry.
    await removeMember(t, "user_ana", entryId, caioId);

    expect((await entryOf(t, entryId)).status).toBe("approved");
    const ledger = await rowsOf(t, "ledger");
    expect(ledger.map((row) => [row.userId, row.amount, row.createdBy])).toEqual([
      [biaId, 2, anaId],
    ]);
    const approvals = (await rowsOf(t, "notifications")).filter(
      (row) => row.event.kind === "entryApproved",
    );
    expect(approvals.map((row) => row.userId)).toEqual([biaId]);
  });

  test("the creator, the Captain and an Admin may remove; another member is forbidden, anyone off the Team notFound", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, caioId } = await seedWorld(t);
    await seedSystemRole(t, await seedUser(t, "user_admin"), "admin");
    const entryId = await record(t, "user_bia", competitionId, { roster: [anaId, caioId] });
    expect(await refusalOf(removeMember(t, "user_eva", entryId, caioId))).toEqual({
      code: "notFound",
    });
    expect(await refusalOf(removeMember(t, "user_dan", entryId, caioId))).toEqual({
      code: "notFound",
    });
    expect(await refusalOf(removeMember(t, "user_caio", entryId, anaId))).toEqual({
      code: "forbidden",
    });

    // Bia (the creator) removes Caio, then an Admin removes Ana.
    await removeMember(t, "user_bia", entryId, caioId);
    await removeMember(t, "user_admin", entryId, anaId);
    expect(await rowsOf(t, "participations")).toHaveLength(1);
    // Ana, the Captain, may remove from someone else's Entry.
    const another = await record(t, "user_bia", competitionId, { roster: [caioId] });
    await removeMember(t, "user_ana", another, caioId);
    expect(await rowsOf(t, "participations")).toHaveLength(2);
  });

  test("refuses removing the creator as forbidden, and someone off the roster as notFound", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId, caioId } = await seedWorld(t);
    const entryId = await record(t, "user_bia", competitionId, { roster: [anaId] });

    expect(await refusalOf(removeMember(t, "user_ana", entryId, biaId))).toEqual({
      code: "forbidden",
    });
    expect(await refusalOf(removeMember(t, "user_bia", entryId, biaId))).toEqual({
      code: "forbidden",
    });
    expect(await refusalOf(removeMember(t, "user_ana", entryId, caioId))).toEqual({
      code: "notFound",
    });
    expect(await rowsOf(t, "participations")).toHaveLength(2);
  });

  test.each(["approved", "rejected"] as const)(
    "refuses a %s Entry as invalidTransition",
    async (status) => {
      const t = testConvex(modules);
      const { competitionId, biaId } = await seedWorld(t);
      const entryId = await record(t, "user_ana", competitionId, { roster: [biaId] });
      await t.run((ctx) => ctx.db.patch(entryId, { status }));

      expect(await refusalOf(removeMember(t, "user_ana", entryId, biaId))).toEqual({
        code: "invalidTransition",
      });
    },
  );
});

describe("entries.withdraw", () => {
  function withdraw(t: TestBackend, clerkUserId: string, entryId: Id<"entries">) {
    return as(t, clerkUserId).mutation(api.entries.withdraw, { entryId });
  }

  test("a roster member withdraws their own unfulfilled Participation, and the Entry goes pending once the rest are fulfilled", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId, caioId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    await fulfil(t, "user_bia", entryId, await upload(t, "user_bia"));
    const before = (await rowsOf(t, "notifications")).length;

    await withdraw(t, "user_caio", entryId);

    expect((await rowsOf(t, "participations")).map((p) => p.userId)).toEqual([anaId, biaId]);
    expect((await entryOf(t, entryId)).status).toBe("pending");
    expect(await rowsOf(t, "notifications")).toHaveLength(before);
  });

  test("under auto review, the withdrawal that leaves everyone fulfilled approves the Entry", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId } = await seedWorld(t, { config: AUTO });
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId] });

    await withdraw(t, "user_bia", entryId);

    expect((await entryOf(t, entryId)).status).toBe("approved");
    expect((await rowsOf(t, "ledger")).map((row) => [row.userId, row.createdBy])).toEqual([
      [anaId, biaId],
    ]);
  });

  test("refuses the creator, a fulfilled member and anyone off the roster as forbidden; off the Team as notFound", async () => {
    const t = testConvex(modules);
    const { competitionId, biaId } = await seedWorld(t);
    await seedSystemRole(t, await seedUser(t, "user_admin"), "admin");
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId] });
    const otherId = await record(t, "user_ana", competitionId, { roster: [biaId] });
    await fulfil(t, "user_bia", otherId, await upload(t, "user_bia"));

    expect(await refusalOf(withdraw(t, "user_ana", entryId))).toEqual({ code: "forbidden" });
    expect(await refusalOf(withdraw(t, "user_caio", entryId))).toEqual({ code: "forbidden" });
    expect(await refusalOf(withdraw(t, "user_admin", entryId))).toEqual({ code: "forbidden" });
    expect(await refusalOf(withdraw(t, "user_bia", otherId))).toEqual({ code: "forbidden" });
    expect(await refusalOf(withdraw(t, "user_dan", entryId))).toEqual({ code: "notFound" });
    expect(await rowsOf(t, "participations")).toHaveLength(4);
  });

  test.each(["approved", "rejected"] as const)(
    "refuses a %s Entry as invalidTransition",
    async (status) => {
      const t = testConvex(modules);
      const { competitionId, biaId } = await seedWorld(t);
      const entryId = await record(t, "user_ana", competitionId, { roster: [biaId] });
      await t.run((ctx) => ctx.db.patch(entryId, { status }));

      expect(await refusalOf(withdraw(t, "user_bia", entryId))).toEqual({
        code: "invalidTransition",
      });
    },
  );
});

describe("entries.remove", () => {
  function remove(t: TestBackend, clerkUserId: string, entryId: Id<"entries">) {
    return as(t, clerkUserId).mutation(api.entries.remove, { entryId });
  }

  test("deletes the Entry and every Participation's Evidence and stored images, keeping the Participations, silently", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId, caioId } = await seedWorld(t);
    const anaImages = await upload(t, "user_ana", 2);
    const entryId = await record(t, "user_ana", competitionId, {
      roster: [biaId, caioId],
      storageIds: anaImages,
    });
    const biaImages = await upload(t, "user_bia");
    await fulfil(t, "user_bia", entryId, biaImages);
    const before = (await rowsOf(t, "notifications")).length;

    await remove(t, "user_ana", entryId);

    expect(await entryOf(t, entryId)).toMatchObject({
      status: "deleted",
      deletedAt: NOW,
      deletedBy: anaId,
    });
    expect((await rowsOf(t, "participations")).map((p) => p.userId)).toEqual([
      anaId,
      biaId,
      caioId,
    ]);
    expect(await rowsOf(t, "evidence")).toEqual([]);
    for (const storageId of [...anaImages, ...biaImages])
      expect(await objectExists(t, storageId)).toBe(false);
    expect(await rowsOf(t, "notifications")).toHaveLength(before);
    expect(await refusalOf(remove(t, "user_ana", entryId))).toEqual({ code: "notFound" });
  });

  test("the creator, the Captain and an Admin may delete; another member is forbidden, anyone off the Team notFound", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId, caioId } = await seedWorld(t);
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    const entries = [
      await record(t, "user_bia", competitionId, { roster: [caioId] }),
      await record(t, "user_bia", competitionId),
      await record(t, "user_bia", competitionId),
    ];

    expect(await refusalOf(remove(t, "user_caio", entries[0]!))).toEqual({ code: "forbidden" });
    expect(await refusalOf(remove(t, "user_dan", entries[0]!))).toEqual({ code: "notFound" });
    expect(await refusalOf(remove(t, "user_eva", entries[0]!))).toEqual({ code: "notFound" });

    await remove(t, "user_bia", entries[0]!);
    await remove(t, "user_ana", entries[1]!);
    await remove(t, "user_admin", entries[2]!);
    expect((await rowsOf(t, "entries")).map((entry) => [entry.status, entry.deletedBy])).toEqual([
      ["deleted", biaId],
      ["deleted", anaId],
      ["deleted", adminId],
    ]);
  });

  test.each(["approved", "rejected"] as const)(
    "refuses a %s Entry as invalidTransition, keeping its Evidence",
    async (status) => {
      const t = testConvex(modules);
      const { competitionId } = await seedWorld(t);
      const entryId = await record(t, "user_ana", competitionId);
      await t.run((ctx) => ctx.db.patch(entryId, { status }));

      expect(await refusalOf(remove(t, "user_ana", entryId))).toEqual({
        code: "invalidTransition",
      });
      expect(await rowsOf(t, "evidence")).toHaveLength(1);
    },
  );

  test("refuses an ended Competition, then any other status but active", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId);

    await t.run((ctx) => ctx.db.patch(competitionId, { status: "ended" }));
    expect(await refusalOf(remove(t, "user_ana", entryId))).toEqual({ code: "competitionEnded" });
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "registration" }));
    expect(await refusalOf(remove(t, "user_ana", entryId))).toEqual({
      code: "competitionNotActive",
    });
  });
});

// ── Review ───────────────────────────────────────────────────────────────────

// A Reviewer off every Team, and an Admin.
async function seedReviewers(t: TestBackend, competitionId: Id<"competitions">) {
  const reviewerId = await seedUser(t, "user_reviewer", "Rui");
  await seedCompetitionRole(t, reviewerId, competitionId, "reviewer");
  const adminId = await seedUser(t, "user_admin", "Alba");
  await seedSystemRole(t, adminId, "admin");
  return { reviewerId, adminId };
}

// A pending group Entry by Ana with Bia, both fulfilled.
async function seedPending(t: TestBackend, options: Parameters<typeof seedWorld>[1] = {}) {
  const world = await seedWorld(t, options);
  const entryId = await record(t, "user_ana", world.competitionId, { roster: [world.biaId] });
  await fulfil(t, "user_bia", entryId, await upload(t, "user_bia"));
  return { ...world, ...(await seedReviewers(t, world.competitionId)), entryId };
}

function approve(
  t: TestBackend,
  clerkUserId: string,
  entryId: Id<"entries">,
  from: "pending" | "rejected",
) {
  return as(t, clerkUserId).mutation(api.entries.approve, { entryId, from });
}

function reject(
  t: TestBackend,
  clerkUserId: string,
  entryId: Id<"entries">,
  from: "pending" | "approved",
  reason = "Blurry photo",
) {
  return as(t, clerkUserId).mutation(api.entries.reject, { entryId, from, reason });
}

describe("entries.approve", () => {
  test("writes the split Ledger rows and tells every Participation User their own Award", async () => {
    const t = testConvex(modules);
    const { entryId, teamId, anaId, biaId, reviewerId } = await seedPending(t);

    await approve(t, "user_reviewer", entryId, "pending");

    expect(await entryOf(t, entryId)).toMatchObject({
      status: "approved",
      reviewedAt: NOW,
      reviewedBy: reviewerId,
    });
    // 20 group points (two of three meet the 2026 count rule) split two ways.
    expect(
      (await rowsOf(t, "ledger")).map((row) => [row.userId, row.amount, row.createdBy]),
    ).toEqual([
      [anaId, 10, reviewerId],
      [biaId, 10, reviewerId],
    ]);
    const approvals = (await rowsOf(t, "notifications")).filter(
      (row) => row.event.kind === "entryApproved",
    );
    expect(approvals.map((row) => [row.userId, row.actorId, row.event])).toEqual([
      [
        anaId,
        reviewerId,
        {
          kind: "entryApproved",
          entryId,
          teamId,
          amount: 10,
          teamAmount: 20,
          groupQualified: true,
        },
      ],
      [
        biaId,
        reviewerId,
        {
          kind: "entryApproved",
          entryId,
          teamId,
          amount: 10,
          teamAmount: 20,
          groupQualified: true,
        },
      ],
    ]);
  });

  test("an Admin may approve their own Team's Entry", async () => {
    const t = testConvex(modules);
    const { entryId, adminId, teamId } = await seedPending(t);
    await seedTeamMember(t, adminId, teamId);

    await approve(t, "user_admin", entryId, "pending");
    expect((await entryOf(t, entryId)).status).toBe("approved");
  });

  test("refuses a caller without review: a Reviewer on the Entry's own Team, a Player, the signed out", async () => {
    const t = testConvex(modules);
    const { entryId, competitionId, caioId } = await seedPending(t);
    await seedCompetitionRole(t, caioId, competitionId, "reviewer");

    expect(await refusalOf(approve(t, "user_caio", entryId, "pending"))).toEqual({
      code: "forbidden",
    });
    expect(await refusalOf(approve(t, "user_ana", entryId, "pending"))).toEqual({
      code: "forbidden",
    });
    // An unapproved Entry stays hidden from anyone off the Team.
    expect(await refusalOf(approve(t, "user_dan", entryId, "pending"))).toEqual({
      code: "notFound",
    });
    expect(await refusalOf(t.mutation(api.entries.approve, { entryId, from: "pending" }))).toEqual({
      code: "unauthenticated",
    });
    expect((await entryOf(t, entryId)).status).toBe("pending");
  });

  test("refuses a deleted Entry as notFound", async () => {
    const t = testConvex(modules);
    const { entryId } = await seedPending(t);
    await t.run((ctx) => ctx.db.patch(entryId, { status: "deleted" }));

    expect(await refusalOf(approve(t, "user_reviewer", entryId, "pending"))).toEqual({
      code: "notFound",
    });
  });

  test("refuses an ended Competition, then any other status but active", async () => {
    const t = testConvex(modules);
    const { entryId, competitionId } = await seedPending(t);

    await t.run((ctx) => ctx.db.patch(competitionId, { status: "ended" }));
    expect(await refusalOf(approve(t, "user_reviewer", entryId, "rejected"))).toEqual({
      code: "competitionEnded",
    });
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "registration" }));
    expect(await refusalOf(approve(t, "user_reviewer", entryId, "pending"))).toEqual({
      code: "competitionNotActive",
    });
    expect((await entryOf(t, entryId)).status).toBe("pending");
  });

  test("refuses a stale from, and an incomplete Entry", async () => {
    const t = testConvex(modules);
    const { entryId, competitionId, caioId } = await seedPending(t);

    expect(await refusalOf(approve(t, "user_reviewer", entryId, "rejected"))).toEqual({
      code: "invalidTransition",
    });
    await approve(t, "user_reviewer", entryId, "pending");
    expect(await refusalOf(approve(t, "user_reviewer", entryId, "pending"))).toEqual({
      code: "invalidTransition",
    });

    const incomplete = await record(t, "user_ana", competitionId, { roster: [caioId] });
    expect(await refusalOf(approve(t, "user_reviewer", incomplete, "pending"))).toEqual({
      code: "invalidTransition",
    });
  });
});

describe("entries.reject", () => {
  test("rejecting a pending Entry stores the reason, writes no Ledger row and tells every member", async () => {
    const t = testConvex(modules);
    const { entryId, teamId, anaId, biaId, reviewerId } = await seedPending(t);

    await reject(t, "user_reviewer", entryId, "pending", "  Blurry photo  ");

    expect(await entryOf(t, entryId)).toMatchObject({
      status: "rejected",
      rejectionReason: "Blurry photo",
      reviewedAt: NOW,
      reviewedBy: reviewerId,
    });
    expect(await rowsOf(t, "ledger")).toEqual([]);
    const rejections = (await rowsOf(t, "notifications")).filter(
      (row) => row.event.kind === "entryRejected",
    );
    expect(rejections.map((row) => [row.userId, row.actorId, row.event])).toEqual([
      [
        anaId,
        reviewerId,
        { kind: "entryRejected", entryId, teamId, reason: "Blurry photo", reversed: false },
      ],
      [
        biaId,
        reviewerId,
        { kind: "entryRejected", entryId, teamId, reason: "Blurry photo", reversed: false },
      ],
    ]);
  });

  test("rejecting an approved Entry reverses its Awards", async () => {
    const t = testConvex(modules);
    const { entryId, anaId, biaId, reviewerId, adminId } = await seedPending(t);
    await approve(t, "user_reviewer", entryId, "pending");

    await reject(t, "user_admin", entryId, "approved", "A fake");

    const ledger = await rowsOf(t, "ledger");
    expect(ledger.map((row) => [row.userId, row.amount, row.createdBy, row.reason])).toEqual([
      [anaId, 10, reviewerId, undefined],
      [biaId, 10, reviewerId, undefined],
      [anaId, -10, adminId, "A fake"],
      [biaId, -10, adminId, "A fake"],
    ]);
    expect(ledger[2]!.reversalOf).toBe(ledger[0]!._id);
    expect(await entryOf(t, entryId)).toMatchObject({
      status: "rejected",
      rejectionReason: "A fake",
      reviewedBy: adminId,
    });
    const rejections = (await rowsOf(t, "notifications")).filter(
      (row) => row.event.kind === "entryRejected",
    );
    expect(rejections.map((row) => row.event)).toEqual([
      expect.objectContaining({ reason: "A fake", reversed: true }),
      expect.objectContaining({ reason: "A fake", reversed: true }),
    ]);
  });

  test("tells a member who has since left the Team", async () => {
    const t = testConvex(modules);
    const { entryId, teamId, biaId } = await seedPending(t);
    await t.run(async (ctx) => {
      const stint = await ctx.db
        .query("teamMembers")
        .withIndex("by_team_and_user", (q) => q.eq("teamId", teamId).eq("userId", biaId))
        .unique();
      await ctx.db.patch(stint!._id, { leftAt: 3000 });
    });

    await reject(t, "user_reviewer", entryId, "pending");
    const rejections = (await rowsOf(t, "notifications")).filter(
      (row) => row.event.kind === "entryRejected",
    );
    expect(rejections.map((row) => row.userId)).toContain(biaId);
  });

  test("refuses a stale from, then a blank or overlong reason", async () => {
    const t = testConvex(modules);
    const { entryId } = await seedPending(t);

    expect(await refusalOf(reject(t, "user_reviewer", entryId, "approved", " "))).toEqual({
      code: "invalidTransition",
    });
    expect(await refusalOf(reject(t, "user_reviewer", entryId, "pending", "   "))).toEqual({
      code: "invalidReason",
    });
    expect(
      await refusalOf(reject(t, "user_reviewer", entryId, "pending", "x".repeat(201))),
    ).toEqual({
      code: "invalidReason",
    });
    expect((await entryOf(t, entryId)).status).toBe("pending");
  });

  test("refuses a Reviewer on the Entry's own Team, and an ended Competition", async () => {
    const t = testConvex(modules);
    const { entryId, competitionId, caioId } = await seedPending(t);
    await seedCompetitionRole(t, caioId, competitionId, "reviewer");

    expect(await refusalOf(reject(t, "user_caio", entryId, "pending"))).toEqual({
      code: "forbidden",
    });
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "ended" }));
    expect(await refusalOf(reject(t, "user_reviewer", entryId, "pending"))).toEqual({
      code: "competitionEnded",
    });
  });
});

describe("re-approval", () => {
  test("re-approving a rejected Entry writes fresh rows under the current configVersion", async () => {
    const t = testConvex(modules);
    const { entryId, competitionId, anaId, biaId, reviewerId } = await seedPending(t);
    await approve(t, "user_reviewer", entryId, "pending");
    await reject(t, "user_reviewer", entryId, "approved");
    await t.run((ctx) => ctx.db.patch(competitionId, { configVersion: 2 }));

    await approve(t, "user_reviewer", entryId, "rejected");

    const entry = await entryOf(t, entryId);
    expect(entry).toMatchObject({ status: "approved", reviewedBy: reviewerId });
    expect(entry.rejectionReason).toBeUndefined();
    const fresh = (await rowsOf(t, "ledger")).slice(4);
    expect(
      fresh.map((row) => [
        row.userId,
        row.amount,
        "tierKey" in row.basis && row.basis.configVersion,
      ]),
    ).toEqual([
      [anaId, 10, 2],
      [biaId, 10, 2],
    ]);
    expect(fresh.every((row) => row.reversalOf === undefined)).toBe(true);
  });

  test("re-approval that would break a Cap is refused capReached", async () => {
    const t = testConvex(modules);
    const USER_DAY = { scope: "user", window: "day", max: 1, counts: "all" } as const;
    const { entryId, competitionId, anaId } = await seedPending(t);
    await reject(t, "user_reviewer", entryId, "pending");
    // With the first Entry rejected, Ana records again; then a Cap is added.
    await record(t, "user_ana", competitionId);
    await t.run(async (ctx) => {
      const { config } = (await ctx.db.get(competitionId))!;
      await ctx.db.patch(competitionId, { config: { ...config, caps: [USER_DAY] } });
    });

    expect(await refusalOf(approve(t, "user_reviewer", entryId, "rejected"))).toEqual({
      code: "capReached",
      cap: USER_DAY,
      userId: anaId,
      windowStart: Date.UTC(2023, 10, 17),
    });
    expect((await entryOf(t, entryId)).status).toBe("rejected");
  });
});

describe("entries.reviewQueue", () => {
  function queue(
    t: TestBackend,
    clerkUserId: string,
    competitionId: Id<"competitions">,
    limit = 20,
  ) {
    return as(t, clerkUserId).query(api.entries.reviewQueue, { competitionId, limit });
  }

  // Pending Entries recorded in this order: Dan's (Early Birds), then a group
  // one by Ana with Bia whose occurredAt is earlier, then Caio's solo one. An
  // incomplete and an approved Entry of Night Owls stay out of the queue.
  async function seedQueue(t: TestBackend) {
    const world = await seedWorld(t);
    const { competitionId, anaId, biaId } = world;
    const reviewers = await seedReviewers(t, competitionId);
    const dans = await record(t, "user_dan", competitionId);
    vi.setSystemTime(NOW + 1000);
    const group = await record(t, "user_ana", competitionId, {
      roster: [biaId],
      occurredAt: AN_HOUR_AGO - 60 * 60 * 1000,
      storageIds: await upload(t, "user_ana", 2),
    });
    await fulfil(t, "user_bia", group, await upload(t, "user_bia"));
    vi.setSystemTime(NOW + 2000);
    const caios = await record(t, "user_caio", competitionId);
    await record(t, "user_bia", competitionId, { roster: [anaId] });
    const approved = await record(t, "user_bia", competitionId);
    await approve(t, "user_reviewer", approved, "pending");
    return { ...world, ...reviewers, dans, group, caios };
  }

  test("lists the Competition's pending Entries oldest first, each with its Team, Tier, points, when it was recorded, roster size and Evidence count", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, otherTeamId, dans, group, caios } = await seedQueue(t);

    const { rows, hasMore } = await queue(t, "user_reviewer", competitionId);

    expect(rows.map((row) => row.entryId)).toEqual([dans, group, caios]);
    expect(hasMore).toBe(false);
    expect(rows[0]).toEqual({
      entryId: dans,
      team: { teamId: otherTeamId, name: "Early Birds" },
      tier: "regular",
      tierLabel: "Regular",
      occurredAt: AN_HOUR_AGO,
      createdAt: expect.any(Number),
      points: 2,
      rosterSize: 1,
      evidenceCount: 1,
    });
    expect(rows[1]).toMatchObject({
      team: { teamId, name: "Night Owls" },
      createdAt: expect.any(Number),
      points: 20,
      rosterSize: 2,
      evidenceCount: 3,
    });
  });

  test("leaves out a Reviewer's own Team, but not an Admin's", async () => {
    const t = testConvex(modules);
    const { competitionId, adminId, otherTeamId, dans, group, caios } = await seedQueue(t);
    const managerId = await seedUser(t, "user_manager");
    await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
    await seedTeamMember(t, managerId, otherTeamId);
    await seedTeamMember(t, adminId, otherTeamId);

    expect((await queue(t, "user_manager", competitionId)).rows.map((row) => row.entryId)).toEqual([
      group,
      caios,
    ]);
    expect((await queue(t, "user_admin", competitionId)).rows.map((row) => row.entryId)).toEqual([
      dans,
      group,
      caios,
    ]);
  });

  test("returns at most limit rows and reports whether more remain", async () => {
    const t = testConvex(modules);
    const { competitionId, dans, group } = await seedQueue(t);

    expect(await queue(t, "user_reviewer", competitionId, 2)).toMatchObject({
      rows: [{ entryId: dans }, { entryId: group }],
      hasMore: true,
    });
    expect((await queue(t, "user_reviewer", competitionId, 3)).hasMore).toBe(false);
  });

  test("refuses anyone without a Competition role or Admin", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedQueue(t);

    expect(await refusalOf(queue(t, "user_ana", competitionId))).toEqual({ code: "forbidden" });
    expect(await refusalOf(queue(t, "user_eva", competitionId))).toEqual({ code: "forbidden" });
    expect(await refusalOf(t.query(api.entries.reviewQueue, { competitionId, limit: 5 }))).toEqual({
      code: "unauthenticated",
    });
  });
});

describe("entries.listApproved", () => {
  function listApproved(
    t: TestBackend,
    clerkUserId: string | null,
    teamId: Id<"teams">,
    limit = 20,
  ) {
    const caller = clerkUserId === null ? t : as(t, clerkUserId);
    return caller.query(api.entries.listApproved, { teamId, limit });
  }

  // Night Owls: a group Entry approved, rejected and re-approved, a solo one
  // approved later in the day, and one rejected and one pending.
  async function seedApproved(t: TestBackend) {
    const world = await seedPending(t);
    const { competitionId, entryId: group } = world;
    await approve(t, "user_reviewer", group, "pending");
    await reject(t, "user_reviewer", group, "approved");
    await approve(t, "user_reviewer", group, "rejected");
    const solo = await record(t, "user_caio", competitionId, { occurredAt: NOW - 60_000 });
    await approve(t, "user_reviewer", solo, "pending");
    const rejected = await record(t, "user_caio", competitionId);
    await reject(t, "user_reviewer", rejected, "pending");
    await record(t, "user_bia", competitionId);
    return { ...world, group, solo };
  }

  test("lists a Team's approved Entries newest occurredAt first, with roster and Ledger total, to anyone", async () => {
    const t = testConvex(modules);
    const { teamId, group, solo, anaId, biaId, caioId } = await seedApproved(t);

    for (const caller of [null, "user_eva", "user_dan"]) {
      const { rows, hasMore } = await listApproved(t, caller, teamId);
      expect(hasMore).toBe(false);
      expect(rows).toEqual([
        {
          entryId: solo,
          tier: "regular",
          tierLabel: "Regular",
          occurredAt: NOW - 60_000,
          roster: [{ userId: caioId, user: { displayName: "Caio" } }],
          points: 2,
        },
        {
          entryId: group,
          tier: "regular",
          tierLabel: "Regular",
          occurredAt: AN_HOUR_AGO,
          roster: [
            { userId: anaId, user: { displayName: "Ana" } },
            { userId: biaId, user: { displayName: "Bia" } },
          ],
          points: 20,
        },
      ]);
    }
  });

  test("returns at most limit rows and reports whether more remain", async () => {
    const t = testConvex(modules);
    const { teamId, solo } = await seedApproved(t);

    expect(await listApproved(t, null, teamId, 1)).toMatchObject({
      rows: [{ entryId: solo }],
      hasMore: true,
    });
  });

  test("a soft-deleted Team is seen by a manager alone, and a draft's Team by no Player", async () => {
    const t = testConvex(modules);
    const { teamId, competitionId } = await seedApproved(t);
    const managerId = await seedUser(t, "user_manager");
    await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
    await t.run((ctx) => ctx.db.patch(teamId, { deletedAt: 3000 }));

    expect(await refusalOf(listApproved(t, null, teamId))).toEqual({ code: "notFound" });
    expect(await refusalOf(listApproved(t, "user_ana", teamId))).toEqual({ code: "notFound" });
    expect((await listApproved(t, "user_manager", teamId)).rows).toHaveLength(2);

    await t.run(async (ctx) => {
      await ctx.db.patch(teamId, { deletedAt: undefined });
      await ctx.db.patch(competitionId, { status: "draft" });
    });
    expect(await refusalOf(listApproved(t, "user_ana", teamId))).toEqual({ code: "notFound" });
    expect((await listApproved(t, "user_manager", teamId)).rows).toHaveLength(2);
  });
});

describe("Ledger rows of an Entry", () => {
  test("Entry detail lists them newest first, each reversed one naming its Reversal, and a listed approved Entry carries its net points", async () => {
    const t = testConvex(modules);
    const { entryId, competitionId } = await seedPending(t);
    const detail = () => as(t, "user_ana").query(api.entries.get, { entryId });
    const listed = async () =>
      (
        await as(t, "user_ana").query(api.entries.listForTeam, {
          competitionId,
          filter: "all",
          limit: 5,
        })
      ).rows[0]!;

    expect((await detail()).ledger).toEqual([]);
    expect(await listed()).not.toHaveProperty("points");

    await approve(t, "user_reviewer", entryId, "pending");
    const awards = (await detail()).ledger;
    expect(awards).toHaveLength(2);
    const earned = awards.reduce((sum, row) => sum + row.amount, 0);
    expect((await listed()).points).toBe(earned);

    await reject(t, "user_reviewer", entryId, "approved");
    const rows = (await detail()).ledger;
    expect(rows.map((row) => row.reversal)).toEqual([true, true, false, false]);
    for (const award of rows.filter((row) => !row.reversal)) {
      expect(rows.map((row) => row.ledgerId)).toContain(award.reversedBy);
    }
    expect(await listed()).not.toHaveProperty("points");

    await approve(t, "user_reviewer", entryId, "rejected");
    expect((await listed()).points).toBe(earned);
  });

  test("carry the Entry's current Tier label and link to the Entry", async () => {
    const t = testConvex(modules);
    const { entryId, teamId, competitionId } = await seedPending(t);
    await approve(t, "user_reviewer", entryId, "pending");
    await reject(t, "user_reviewer", entryId, "approved");
    // A label edit shows on every row, the Reversals' included.
    await t.run(async (ctx) => {
      const { config } = (await ctx.db.get(competitionId))!;
      await ctx.db.patch(competitionId, {
        config: {
          ...config,
          scoring: {
            ...config.scoring,
            tiers: config.scoring.tiers.map((tier) =>
              tier.key === "regular" ? { ...tier, label: "Everyday" } : tier,
            ),
          },
        },
      });
    });

    const { rows } = await as(t, "user_eva").query(api.ledger.listForTeam, { teamId, limit: 10 });

    expect(rows).toHaveLength(4);
    for (const row of rows) {
      expect(row).toMatchObject({
        sourceKind: "entry",
        label: "Everyday",
        href: `entries/${entryId}`,
      });
    }
  });
});

// One structured console line per mutation and action, whatever its outcome (functions.ts).
describe("wide events", () => {
  let log: MockInstance<typeof console.log>;

  beforeEach(() => {
    log = vi.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    log.mockRestore();
  });

  // Every line printed since the last call, parsed.
  function printedEvents(): Record<string, unknown>[] {
    const events = log.mock.calls.map(([line]) => JSON.parse(line as string));
    log.mockClear();
    return events;
  }

  test("a successful mutation prints one line with its caller, scope and call context", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seedWorld(t);
    const storageIds = await upload(t, "user_ana");
    printedEvents();

    const entryId = await record(t, "user_ana", competitionId, { storageIds });

    expect(printedEvents()).toEqual([
      {
        function: "entries:create",
        function_type: "mutation",
        trigger: "client",
        request_id: expect.any(String),
        timestamp: NOW,
        deployment: "test",
        environment: "dev",
        release: "local",
        outcome: "success",
        sample_rate: 1,
        user_id: "user_ana",
        system_roles: [],
        membership: "captain",
        competition_id: competitionId,
        team_id: teamId,
        entry_id: entryId,
        tier: "regular",
        roster_size: 1,
        evidence_count: 1,
        from: "incomplete",
        to: "pending",
      },
    ]);
  });

  test("an upload's admission names its User on the action too", async () => {
    const t = testConvex(modules);
    await seedWorld(t);
    printedEvents();

    await upload(t, "user_ana");

    const events = printedEvents().filter(({ function: name }) => String(name).includes("pload"));
    expect(events).toContainEqual(
      expect.objectContaining({ function: "evidence:registerUpload", user_id: "user_ana" }),
    );
  });

  test("a reviewer's call carries their roles and the Entry's Team, not their own", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, danId } = await seedWorld(t);
    await seedCompetitionRole(t, danId, competitionId, "reviewer");
    await seedSystemRole(t, danId, "admin");
    const entryId = await record(t, "user_ana", competitionId);
    printedEvents();

    await as(t, "user_dan").mutation(api.entries.approve, { entryId, from: "pending" });

    expect(printedEvents()).toEqual([
      expect.objectContaining({
        function: "entries:approve",
        outcome: "success",
        user_id: "user_dan",
        system_roles: ["admin"],
        competition_role: "reviewer",
        membership: "player",
        competition_id: competitionId,
        team_id: teamId,
      }),
    ]);
  });

  test("a refused mutation prints its line although it rolls back, with the Cap it broke", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seedWorld(t, { config: PRESETS["2026"].config });
    await record(t, "user_ana", competitionId);
    const storageIds = await upload(t, "user_ana");
    printedEvents();

    await refusalOf(record(t, "user_ana", competitionId, { storageIds }));

    expect(printedEvents()).toEqual([
      expect.objectContaining({
        function: "entries:create",
        outcome: "refused",
        refusal_code: "capReached",
        refusal_kind: "domain",
        cap_key: "user_day_all",
        cap_max: 1,
        // Midnight in Lisbon, which is on UTC in November.
        window_start: Date.UTC(2023, 10, 17),
        user_id: "user_ana",
        competition_id: competitionId,
        team_id: teamId,
      }),
    ]);
  });

  test("a refusal's bounds are on its line, and a bare refusal adds nothing", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    await refusalOf(record(t, "user_ana", competitionId, { storageIds: [] }));
    expect(printedEvents()).toEqual([
      expect.objectContaining({
        refusal_code: "invalidEvidenceCount",
        evidence_min: 1,
        evidence_max: 5,
      }),
    ]);

    await refusalOf(t.mutation(api.entries.create, createArgs(competitionId)));
    expect(printedEvents()).toEqual([
      {
        function: "entries:create",
        function_type: "mutation",
        trigger: "client",
        request_id: expect.any(String),
        timestamp: NOW,
        deployment: "test",
        environment: "dev",
        release: "local",
        outcome: "refused",
        refusal_code: "unauthenticated",
        refusal_kind: "auth",
        sample_rate: 1,
      },
    ]);
  });

  test("a broken invariant prints as an error", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const entryId = await record(t, "user_ana", competitionId);
    await t.run((ctx) => ctx.db.delete("competitions", competitionId));
    printedEvents();

    await expect(as(t, "user_ana").mutation(api.entries.remove, { entryId })).rejects.toThrow(
      TypeError,
    );

    expect(printedEvents()).toEqual([
      expect.objectContaining({
        function: "entries:remove",
        outcome: "error",
        error_type: "TypeError",
        error_message: expect.stringContaining("null"),
        user_id: "user_ana",
      }),
    ]);
  });

  test("the upload action and the internal mutation it runs each print a line, and only the action is timed", async () => {
    const t = testConvex(modules);
    await seedWorld(t);

    await upload(t, "user_ana");

    const events = printedEvents();
    expect(events).toEqual([
      expect.objectContaining({
        function: "evidence:admitUpload",
        function_type: "mutation",
        outcome: "success",
        user_id: "user_ana",
      }),
      expect.objectContaining({
        function: "evidence:registerUpload",
        function_type: "action",
        outcome: "success",
        duration_ms: 0,
      }),
    ]);
    expect(events[0]).not.toHaveProperty("duration_ms");
    expect(events[0]!["request_id"]).toBe(events[1]!["request_id"]);
  });

  test("queries print nothing", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    await as(t, "user_ana").query(api.entries.formOptions, { competitionId });

    expect(printedEvents()).toEqual([]);
  });

  test("the client's context is recorded and never reaches the Entry", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);
    const storageIds = await upload(t, "user_ana");
    printedEvents();

    await as(t, "user_ana").mutation(api.entries.create, {
      ...createArgs(competitionId, storageIds),
      _client: { session_id: "session_1", platform: "web", release: "0123456789ab" },
    });

    expect(printedEvents()).toEqual([
      expect.objectContaining({
        outcome: "success",
        session_id: "session_1",
        platform: "web",
        client_release: "0123456789ab",
        release: "local",
      }),
    ]);
  });
});
