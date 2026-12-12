import {
  BLANK_CONFIGURATION,
  type Configuration,
  configurationIssues,
} from "@urban-legends/domain";
import type { TestConvex } from "convex-test";
import type { FunctionArgs } from "convex/server";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { type SeededRow, seedSeasonFixture } from "../testing/seasonFixtures";
import { api } from "./_generated/api";
import type { Doc, Id, TableNames } from "./_generated/dataModel";
import { writeAdjustment } from "./ledger";
import { pushNotifications } from "./notifications";
import { PRESETS } from "./presets";
import schema from "./schema";
import { fixtureClerkUserId } from "./seasonFixtures";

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

type T = TestConvex<typeof schema>;

const CREATOR_2025 = fixtureClerkUserId("2025", "creator");
const CREATOR_2026 = fixtureClerkUserId("2026", "creator");
const CAPTAIN_2026 = fixtureClerkUserId("2026", "captain");
const MEMBER_2026 = fixtureClerkUserId("2026", "member");

const ROW_KEYS = [
  "_id",
  "name",
  "status",
  "registrationOpensAt",
  "registrationClosesAt",
  "startsAt",
  "endsAt",
  "timezone",
  "membership",
];

function as(t: T, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

function only<Row>(rows: Row[], what: string): Row {
  const [row, ...rest] = rows;
  if (row === undefined || rest.length > 0) throw new Error(`expected one ${what}`);
  return row;
}

function fixtureIds(rows: SeededRow[]) {
  return {
    competitionId: only(
      rows.flatMap((r) => (r.table === "competitions" ? [r.id] : [])),
      "competition",
    ),
    teamId: only(
      rows.flatMap((r) => (r.table === "teams" ? [r.id] : [])),
      "team",
    ),
  };
}

// Both fixtures, active, each with its creator as manager and one Team.
async function seed(t: T) {
  const s2025 = fixtureIds((await seedSeasonFixture(t, "2025")).rows);
  const s2026 = fixtureIds((await seedSeasonFixture(t, "2026")).rows);
  return { c2025: s2025.competitionId, c2026: s2026.competitionId, team2026: s2026.teamId };
}

// Seed helpers stay in this file: a non-test module under convex/ would be
// bundled by Convex.
function seedUser(t: T, clerkUserId: string, extra: { deletedAt?: number } = {}) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000, ...extra }),
  );
}

async function seedAdmin(t: T) {
  const userId = await seedUser(t, "user_admin");
  await t.run((ctx) =>
    ctx.db.insert("systemRoles", { userId, role: "admin", createdBy: userId, updatedAt: 1000 }),
  );
}

async function seedReviewer(t: T, competitionId: Id<"competitions">) {
  const userId = await seedUser(t, "user_reviewer");
  await t.run((ctx) =>
    ctx.db.insert("competitionRoles", {
      userId,
      competitionId,
      role: "reviewer",
      createdBy: userId,
      updatedAt: 1000,
    }),
  );
}

// The 2026 fixture becomes the draft: its creator manages it, and the 2025
// creator manages another Competition only.
async function makeDraft(t: T, competitionId: Id<"competitions">) {
  await t.run((ctx) => ctx.db.patch(competitionId, { status: "draft" }));
}

// `suffix` keeps the owner's clerk id and the name apart when two rows share a
// status.
function seedCompetition(
  t: T,
  status: Doc<"competitions">["status"],
  overrides: { suffix?: string; startsAt?: number; endsAt?: number } = {},
) {
  const { suffix = "", startsAt = 1_700_000_000_000, endsAt = 1_700_600_000_000 } = overrides;
  return t.run(async (ctx) => {
    const createdBy = await ctx.db.insert("users", {
      clerkUserId: `user_owner_${status}${suffix}`,
      clerkUpdatedAt: 1000,
      updatedAt: 1000,
    });
    return ctx.db.insert("competitions", {
      name: `Urban Legends (${status}${suffix})`,
      description: "The annual run.",
      status,
      startsAt,
      endsAt,
      registrationOpensAt: 1_699_000_000_000,
      registrationClosesAt: 1_699_900_000_000,
      config: { ...PRESETS["2026"].config, timezone: "America/New_York" },
      configVersion: 1,
      createdBy,
      updatedAt: 1000,
    });
  });
}

// A deleted User who still holds a live TeamMember row: the Teams leg of the
// deletion cascade does not exist yet.
async function seedDeletedMember(t: T, teamId: Id<"teams">, competitionId: Id<"competitions">) {
  const userId = await seedUser(t, "user_deleted", { deletedAt: 2000 });
  await t.run((ctx) =>
    ctx.db.insert("teamMembers", {
      teamId,
      userId,
      competitionId,
      role: "member",
      joinedAt: 1000,
      createdBy: userId,
      updatedAt: 1000,
    }),
  );
}

async function refusalCode(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ConvexError);
    return (error as ConvexError<{ code: string }>).data.code;
  }
  throw new Error("expected a refusal");
}

async function refusalData(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ConvexError);
    return (error as ConvexError<{ code: string }>).data;
  }
  throw new Error("expected a refusal");
}

function list(t: T, clerkUserId?: string) {
  return (clerkUserId === undefined ? t : as(t, clerkUserId)).query(
    api.competitions.listForViewer,
    {},
  );
}

async function idsFor(t: T, clerkUserId?: string) {
  return (await list(t, clerkUserId)).competitions.map((row) => row._id);
}

async function rowFor(t: T, clerkUserId: string, competitionId: Id<"competitions">) {
  const row = (await list(t, clerkUserId)).competitions.find((r) => r._id === competitionId);
  if (row === undefined) throw new Error(`no row for ${competitionId}`);
  return row;
}

describe("listForViewer", () => {
  test("a draft is listed for its manager and an Admin only", async () => {
    const t = testConvex(modules);
    const { c2025, c2026 } = await seed(t);
    await makeDraft(t, c2026);
    await seedAdmin(t);
    await seedReviewer(t, c2026);
    await seedUser(t, "user_plain");

    for (const caller of [CREATOR_2026, "user_admin"]) {
      expect(await idsFor(t, caller)).toEqual([c2025, c2026]);
    }
    for (const caller of [CREATOR_2025, "user_reviewer", CAPTAIN_2026, "user_plain", undefined]) {
      expect({ caller, ids: await idsFor(t, caller) }).toEqual({ caller, ids: [c2025] });
    }
  });

  test("home order: active and registration by start, ended by latest end, drafts newest first", async () => {
    const t = testConvex(modules);
    const DAY = 86_400_000;
    const at = (days: number) => 1_700_000_000_000 + days * DAY;
    // Each pair is inserted against home order, so a rank left unsorted fails,
    // and its other date disagrees with its key, so sorting on the wrong one
    // fails too.
    const draftOld = await seedCompetition(t, "draft", { suffix: " old" });
    const endedEarly = await seedCompetition(t, "ended", {
      suffix: " early",
      startsAt: at(0),
      endsAt: at(10),
    });
    const activeLate = await seedCompetition(t, "active", {
      suffix: " late",
      startsAt: at(5),
      endsAt: at(50),
    });
    const registrationLate = await seedCompetition(t, "registration", {
      suffix: " late",
      startsAt: at(70),
      endsAt: at(90),
    });
    const endedLate = await seedCompetition(t, "ended", {
      suffix: " late",
      startsAt: at(1),
      endsAt: at(20),
    });
    const activeEarly = await seedCompetition(t, "active", {
      suffix: " early",
      startsAt: at(2),
      endsAt: at(40),
    });
    const draftNew = await seedCompetition(t, "draft", { suffix: " new" });
    const registrationEarly = await seedCompetition(t, "registration", {
      suffix: " early",
      startsAt: at(60),
      endsAt: at(80),
    });
    await seedAdmin(t);

    expect(await idsFor(t, "user_admin")).toEqual([
      activeEarly,
      activeLate,
      registrationEarly,
      registrationLate,
      endedLate,
      endedEarly,
      draftNew,
      draftOld,
    ]);
  });

  test("the 2026 captain is Captain on 2026 with its Team and a Spectator on 2025", async () => {
    const t = testConvex(modules);
    const { c2025, c2026, team2026 } = await seed(t);

    const { systemRoles, competitions } = await list(t, CAPTAIN_2026);
    expect(systemRoles).toEqual([]);
    const [r2025, r2026] = competitions;
    expect(r2026).toMatchObject({ _id: c2026, membership: "captain", teamId: team2026 });
    expect(r2026).not.toHaveProperty("competitionRole");
    expect(r2025).toMatchObject({ _id: c2025, membership: "spectator" });
    expect(r2025).not.toHaveProperty("teamId");
    expect(r2025).not.toHaveProperty("competitionRole");
  });

  test("the 2026 member is a Player with its Team", async () => {
    const t = testConvex(modules);
    const { c2026, team2026 } = await seed(t);

    expect(await rowFor(t, MEMBER_2026, c2026)).toMatchObject({
      membership: "player",
      teamId: team2026,
    });
  });

  test("a Reviewer is a Spectator with competitionRole and no systemRoles", async () => {
    const t = testConvex(modules);
    const { c2026 } = await seed(t);
    await seedReviewer(t, c2026);

    const { systemRoles } = await list(t, "user_reviewer");
    expect(systemRoles).toEqual([]);
    const row = await rowFor(t, "user_reviewer", c2026);
    expect(row).toMatchObject({ membership: "spectator", competitionRole: "reviewer" });
    expect(row).not.toHaveProperty("teamId");
  });

  test("the 2026 creator's row names competition_manager", async () => {
    const t = testConvex(modules);
    const { c2026 } = await seed(t);

    expect(await rowFor(t, CREATOR_2026, c2026)).toMatchObject({
      membership: "spectator",
      competitionRole: "competition_manager",
    });
    expect((await list(t, CREATOR_2026)).systemRoles).toEqual(["organizer"]);
  });

  test("an Admin sees every row, drafts included, each as a Spectator with no role", async () => {
    const t = testConvex(modules);
    const { c2025, c2026 } = await seed(t);
    const ended = await seedCompetition(t, "ended");
    const draft = await seedCompetition(t, "draft");
    await seedAdmin(t);

    const { systemRoles, competitions } = await list(t, "user_admin");
    expect(systemRoles).toEqual(["admin"]);
    expect(competitions.map((r) => r._id)).toEqual([c2025, c2026, ended, draft]);
    for (const row of competitions) {
      expect(row.membership).toBe("spectator");
      expect(row).not.toHaveProperty("competitionRole");
      expect(row).not.toHaveProperty("teamId");
    }
  });

  test("a plain User sees every non-draft row as a Spectator", async () => {
    const t = testConvex(modules);
    const { c2025, c2026 } = await seed(t);
    const registration = await seedCompetition(t, "registration");
    await seedCompetition(t, "draft");
    await seedUser(t, "user_plain");

    const { systemRoles, competitions } = await list(t, "user_plain");
    expect(systemRoles).toEqual([]);
    expect(competitions.map((r) => r._id)).toEqual([c2025, c2026, registration]);
    for (const row of competitions) expect(row.membership).toBe("spectator");
  });

  test("a row holds exactly the listed keys, with the Competition's own timezone", async () => {
    const t = testConvex(modules);
    const { c2026 } = await seed(t);
    await seedReviewer(t, c2026);
    await seedCompetition(t, "ended");

    for (const caller of [CAPTAIN_2026, "user_reviewer", CREATOR_2026, undefined]) {
      const { competitions } = await list(t, caller);
      for (const row of competitions) {
        const extra = ["teamId", "competitionRole"].filter((key) => key in row);
        expect(Object.keys(row).sort()).toEqual([...ROW_KEYS, ...extra].sort());

        const stored = await t.run((ctx) => ctx.db.get("competitions", row._id));
        expect(row).toEqual({
          _id: stored!._id,
          name: stored!.name,
          status: stored!.status,
          registrationOpensAt: stored!.registrationOpensAt,
          registrationClosesAt: stored!.registrationClosesAt,
          startsAt: stored!.startsAt,
          endsAt: stored!.endsAt,
          timezone: stored!.config.timezone,
          membership: row.membership,
          ...("teamId" in row && { teamId: row.teamId }),
          ...("competitionRole" in row && { competitionRole: row.competitionRole }),
        });
      }
    }
  });

  test("signed out: registration, active and ended rows as Spectator, no roles, no drafts", async () => {
    const t = testConvex(modules);
    const registration = await seedCompetition(t, "registration");
    const active = await seedCompetition(t, "active");
    const ended = await seedCompetition(t, "ended");
    await seedCompetition(t, "draft");

    const result = await list(t);
    expect(result.systemRoles).toEqual([]);
    expect(result.competitions.map((r) => r._id)).toEqual([active, registration, ended]);
    for (const row of result.competitions) {
      expect(row.membership).toBe("spectator");
      expect(row).not.toHaveProperty("teamId");
      expect(row).not.toHaveProperty("competitionRole");
    }
  });

  test("a deleted User with a live TeamMember row, and a provisioning one, get the signed-out shape", async () => {
    const t = testConvex(modules);
    const { c2025, c2026, team2026 } = await seed(t);
    await seedDeletedMember(t, team2026, c2026);
    await seedCompetition(t, "draft");

    const signedOut = await list(t);
    expect(signedOut.competitions.map((r) => r._id)).toEqual([c2025, c2026]);
    for (const caller of ["user_deleted", "user_not_yet_provisioned"]) {
      expect({ caller, result: await list(t, caller) }).toEqual({ caller, result: signedOut });
    }
  });
});

describe("get", () => {
  const DETAIL_KEYS = [
    "_id",
    "name",
    "description",
    "status",
    "startsAt",
    "endsAt",
    "registrationOpensAt",
    "registrationClosesAt",
    "timezone",
    "presetKey",
  ];

  function get(t: T, competitionId: string, clerkUserId?: string) {
    return (clerkUserId === undefined ? t : as(t, clerkUserId)).query(api.competitions.get, {
      competitionId,
    });
  }

  async function detailOf(t: T, competitionId: Id<"competitions">) {
    const c = await t.run((ctx) => ctx.db.get("competitions", competitionId));
    return {
      _id: c!._id,
      name: c!.name,
      description: c!.description,
      status: c!.status,
      startsAt: c!.startsAt,
      endsAt: c!.endsAt,
      registrationOpensAt: c!.registrationOpensAt,
      registrationClosesAt: c!.registrationClosesAt,
      timezone: c!.config.timezone,
      ...(c!.presetKey !== undefined && { presetKey: c!.presetKey }),
    };
  }

  test("null for a deleted id and for a string that is no id", async () => {
    const t = testConvex(modules);
    const gone = await seedCompetition(t, "active");
    await t.run((ctx) => ctx.db.delete("competitions", gone));

    expect(await get(t, gone)).toBeNull();
    expect(await get(t, "not-an-id")).toBeNull();
  });

  test("null for a draft to a signed-out caller, a plain User, another manager and a Reviewer", async () => {
    const t = testConvex(modules);
    const { c2026 } = await seed(t);
    await makeDraft(t, c2026);
    await seedReviewer(t, c2026);
    await seedUser(t, "user_plain");

    for (const caller of [undefined, "user_plain", CREATOR_2025, "user_reviewer"]) {
      expect({ caller, result: await get(t, c2026, caller) }).toEqual({ caller, result: null });
    }
  });

  test("an active Competition to a signed-out caller, and the draft to its manager and an Admin", async () => {
    const t = testConvex(modules);
    const { c2025, c2026 } = await seed(t);
    await makeDraft(t, c2026);
    await seedAdmin(t);

    const active = await get(t, c2025);
    expect(Object.keys(active!).sort()).toEqual([...DETAIL_KEYS].sort());
    expect(active).toEqual(await detailOf(t, c2025));

    for (const caller of [CREATOR_2026, "user_admin"]) {
      const draft = await get(t, c2026, caller);
      expect(draft).toEqual(await detailOf(t, c2026));
      expect(draft!.status).toBe("draft");
    }
  });

  test("the Preset a Competition started from, and no presetKey for a Blank one", async () => {
    const t = testConvex(modules);
    const { c2026 } = await seed(t);
    await seedAdmin(t);
    const blank = await as(t, "user_admin").mutation(api.competitions.create, {
      name: "Blank run",
      description: "",
      start: { blank: true },
      registrationOpensAt: 1_699_000_000_000,
      registrationClosesAt: 1_699_900_000_000,
      startsAt: 1_700_000_000_000,
      endsAt: 1_700_600_000_000,
    });

    expect((await get(t, c2026))!.presetKey).toBe("2026");
    const detail = await get(t, blank, "user_admin");
    expect(Object.keys(detail!).sort()).toEqual(
      DETAIL_KEYS.filter((k) => k !== "presetKey").sort(),
    );
  });
});

describe("create", () => {
  const DATES = {
    registrationOpensAt: 1_699_000_000_000,
    registrationClosesAt: 1_699_900_000_000,
    startsAt: 1_700_000_000_000,
    endsAt: 1_700_600_000_000,
  };

  function create(
    t: T,
    clerkUserId: string,
    args: Partial<FunctionArgs<typeof api.competitions.create>>,
  ) {
    return as(t, clerkUserId).mutation(api.competitions.create, {
      name: "Urban Legends 2026",
      description: "The annual run.",
      start: { preset: "2026" },
      ...DATES,
      ...args,
    });
  }

  // A User holding a live Organizer System role, or a revoked one.
  async function seedOrganizer(
    t: T,
    clerkUserId: string,
    extra: { timezone?: string; revokedAt?: number } = {},
  ) {
    const { revokedAt, ...user } = extra;
    return t.run(async (ctx) => {
      const userId = await ctx.db.insert("users", {
        clerkUserId,
        clerkUpdatedAt: 1000,
        updatedAt: 1000,
        ...user,
      });
      await ctx.db.insert("systemRoles", {
        userId,
        role: "organizer",
        createdBy: userId,
        updatedAt: 1000,
        ...(revokedAt !== undefined && { revokedAt }),
      });
      return userId;
    });
  }

  function competitionRows(t: T) {
    return t.run((ctx) => ctx.db.query("competitions").collect());
  }

  test.each(["2025", "2026"] as const)(
    "the %s Preset makes a draft holding its Configuration, with the name trimmed",
    async (key) => {
      const t = testConvex(modules);
      const creator = await seedOrganizer(t, "user_organizer");

      const id = await create(t, "user_organizer", {
        name: "  Urban Legends 2026  ",
        start: { preset: key },
      });

      const row = await t.run((ctx) => ctx.db.get("competitions", id));
      expect(row).toMatchObject({
        name: "Urban Legends 2026",
        description: "The annual run.",
        status: "draft",
        presetKey: key,
        configVersion: 1,
        createdBy: creator,
        ...DATES,
      });
      expect(row!.config).toEqual(PRESETS[key].config);
    },
  );

  test("Blank uses the creator's timezone, or Europe/Lisbon without one, and has no presetKey", async () => {
    const t = testConvex(modules);
    await seedOrganizer(t, "user_no_zone");
    await seedOrganizer(t, "user_new_york", { timezone: "America/New_York" });

    for (const [clerkUserId, name, timezone] of [
      ["user_no_zone", "Lisbon run", "Europe/Lisbon"],
      ["user_new_york", "New York run", "America/New_York"],
    ] as const) {
      const id = await create(t, clerkUserId, { name, start: { blank: true } });
      const row = await t.run((ctx) => ctx.db.get("competitions", id));
      expect(row!.config).toEqual(BLANK_CONFIGURATION(timezone));
      expect("presetKey" in row!).toBe(false);
    }
  });

  test("writes version 1 of the Configuration and makes the creator its manager", async () => {
    const t = testConvex(modules);
    const creator = await seedOrganizer(t, "user_organizer");

    const competitionId = await create(t, "user_organizer", {});

    const competition = await t.run((ctx) => ctx.db.get("competitions", competitionId));
    const versions = await t.run((ctx) => ctx.db.query("competitionConfigVersions").collect());
    expect(versions).toHaveLength(1);
    expect(versions[0]).toMatchObject({ competitionId, version: 1, createdBy: creator });
    expect(versions[0]!.config).toEqual(competition!.config);

    const roles = await t.run((ctx) => ctx.db.query("competitionRoles").collect());
    expect(roles).toHaveLength(1);
    expect(roles[0]).toMatchObject({
      userId: creator,
      competitionId,
      role: "competition_manager",
      createdBy: creator,
    });
    expect(roles[0]).not.toHaveProperty("revokedAt");
  });

  test("an Admin with no Organizer role creates and becomes the manager", async () => {
    const t = testConvex(modules);
    await seedAdmin(t);

    const competitionId = await create(t, "user_admin", {});

    const admin = await t.run((ctx) =>
      ctx.db
        .query("users")
        .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", "user_admin"))
        .unique(),
    );
    const roles = await t.run((ctx) => ctx.db.query("competitionRoles").collect());
    expect(roles).toEqual([
      expect.objectContaining({
        userId: admin!._id,
        competitionId,
        role: "competition_manager",
      }),
    ]);
  });

  test("refuses nameTaken for the same name in another case or with surrounding spaces", async () => {
    const t = testConvex(modules);
    await seedOrganizer(t, "user_organizer");
    await create(t, "user_organizer", { name: "Urban Legends 2026" });

    for (const name of ["urban legends 2026", "  Urban Legends 2026  ", "URBAN LEGENDS 2026"]) {
      expect({ name, code: await refusalCode(create(t, "user_organizer", { name })) }).toEqual({
        name,
        code: "nameTaken",
      });
    }
    expect(await competitionRows(t)).toHaveLength(1);
  });

  test("rejects a name that trims to empty, not as a Refusal, and writes nothing", async () => {
    const t = testConvex(modules);
    await seedOrganizer(t, "user_organizer");

    const error = await create(t, "user_organizer", { name: "   " }).catch((e: unknown) => e);
    expect(error).not.toBeInstanceOf(ConvexError);
    expect(error).toHaveProperty("message", expect.stringMatching(/needs a name/));
    expect(await competitionRows(t)).toEqual([]);
  });

  test.each([
    [
      "registration closes before it opens",
      { registrationClosesAt: DATES.registrationOpensAt - 1 },
    ],
    ["registration closes as it opens", { registrationClosesAt: DATES.registrationOpensAt }],
    ["it ends before it starts", { endsAt: DATES.startsAt - 1 }],
    ["it ends as it starts", { endsAt: DATES.startsAt }],
  ])("refuses invalidDates when %s and writes nothing", async (_, dates) => {
    const t = testConvex(modules);
    await seedOrganizer(t, "user_organizer");

    expect(await refusalCode(create(t, "user_organizer", dates))).toBe("invalidDates");
    expect(await competitionRows(t)).toEqual([]);
  });

  test("refuses forbidden to a User with no System role and to a revoked Organizer", async () => {
    const t = testConvex(modules);
    await seedUser(t, "user_plain");
    await seedOrganizer(t, "user_former", { revokedAt: 2000 });

    for (const caller of ["user_plain", "user_former"]) {
      expect({ caller, code: await refusalCode(create(t, caller, {})) }).toEqual({
        caller,
        code: "forbidden",
      });
    }
    expect(await competitionRows(t)).toEqual([]);
  });
});

// Start notifies the roster, so these build their backend with the push
// component registered. Every send schedules the component's coordinator 250 ms
// out, and a queued push would reach Expo over `fetch`. Timers are faked and
// never advanced, so neither runs; the stub proves no request left the test.
describe("managing a Competition", () => {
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

  const TRANSITIONS = [
    ["openRegistration", "draft", "registration"],
    ["start", "registration", "active"],
    ["end", "active", "ended"],
  ] as const;

  type Transition = (typeof TRANSITIONS)[number][0];
  type Status = Doc<"competitions">["status"];

  const DETAILS = {
    name: "Urban Legends Autumn",
    description: "The autumn run.",
    registrationOpensAt: 1_800_000_000_000,
    registrationClosesAt: 1_800_100_000_000,
    startsAt: 1_800_200_000_000,
    endsAt: 1_800_900_000_000,
  };

  async function seed2026(t: T) {
    return fixtureIds((await seedSeasonFixture(t, "2026")).rows);
  }

  function competition(t: T, competitionId: Id<"competitions">) {
    return t.run((ctx) => ctx.db.get("competitions", competitionId));
  }

  function setStatus(t: T, competitionId: Id<"competitions">, status: Status) {
    return t.run((ctx) => ctx.db.patch(competitionId, { status }));
  }

  async function userIdOf(t: T, clerkUserId: string) {
    const user = await t.run((ctx) =>
      ctx.db
        .query("users")
        .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
        .unique(),
    );
    if (user === null) throw new Error(`no user ${clerkUserId}`);
    return user._id;
  }

  function transition(
    t: T,
    clerkUserId: string,
    name: Transition,
    competitionId: Id<"competitions">,
    from: Status,
  ) {
    return as(t, clerkUserId).mutation(api.competitions[name], { competitionId, from });
  }

  function updateDetails(
    t: T,
    clerkUserId: string,
    competitionId: Id<"competitions">,
    details: Partial<typeof DETAILS> = {},
  ) {
    return as(t, clerkUserId).mutation(api.competitions.updateDetails, {
      competitionId,
      ...DETAILS,
      ...details,
    });
  }

  function lifecycleWarnings(t: T, clerkUserId: string, competitionId: Id<"competitions">) {
    return as(t, clerkUserId).query(api.competitions.lifecycleWarnings, { competitionId });
  }

  function updateConfiguration(
    t: T,
    clerkUserId: string,
    competitionId: Id<"competitions">,
    config: Configuration,
    expectedVersion = 1,
  ) {
    return as(t, clerkUserId).mutation(api.competitions.updateConfiguration, {
      competitionId,
      expectedVersion,
      config,
    });
  }

  function configVersionRows(t: T, competitionId: Id<"competitions">) {
    return t.run((ctx) =>
      ctx.db
        .query("competitionConfigVersions")
        .withIndex("by_competition_and_version", (q) => q.eq("competitionId", competitionId))
        .collect(),
    );
  }

  // The Competition row and its version rows, so a refused save can be shown to
  // have written nothing.
  async function configState(t: T, competitionId: Id<"competitions">) {
    return {
      competition: await competition(t, competitionId),
      versions: await configVersionRows(t, competitionId),
    };
  }

  async function currentConfig(t: T, competitionId: Id<"competitions">) {
    return structuredClone((await competition(t, competitionId))!.config);
  }

  function listVersions(t: T, clerkUserId: string, competitionId: Id<"competitions">) {
    return as(t, clerkUserId).query(api.configVersions.list, { competitionId });
  }

  function getVersion(
    t: T,
    clerkUserId: string,
    competitionId: Id<"competitions">,
    version: number,
  ) {
    return as(t, clerkUserId).query(api.configVersions.get, { competitionId, version });
  }

  function notificationRows(t: T) {
    return t.run((ctx) => ctx.db.query("notifications").collect());
  }

  // The season fixture seeds notifications of its own, so a test snapshots
  // them first and reads only the rows written after.
  async function notificationsSince(t: T, before: Doc<"notifications">[]) {
    const seen = new Set(before.map((row) => row._id));
    return (await notificationRows(t)).filter((row) => !seen.has(row._id));
  }

  function joinRequestRows(t: T) {
    return t.run((ctx) => ctx.db.query("joinRequests").collect());
  }

  // A live stint, or an ended one when `leftAt` is given.
  function seedTeamMember(
    t: T,
    teamId: Id<"teams">,
    competitionId: Id<"competitions">,
    userId: Id<"users">,
    extra: { leftAt?: number } = {},
  ) {
    return t.run((ctx) =>
      ctx.db.insert("teamMembers", {
        teamId,
        userId,
        competitionId,
        role: "member",
        joinedAt: 1000,
        createdBy: userId,
        updatedAt: 1000,
        ...extra,
      }),
    );
  }

  function seedTeam(
    t: T,
    competitionId: Id<"competitions">,
    createdBy: Id<"users">,
    extra: { name?: string; deletedAt?: number } = {},
  ) {
    return t.run((ctx) =>
      ctx.db.insert("teams", {
        competitionId,
        name: "Early Birds",
        joinPolicy: "open",
        createdBy,
        updatedAt: 1000,
        ...extra,
      }),
    );
  }

  describe("openRegistration, start and end", () => {
    test.each(TRANSITIONS)(
      "%s moves %s to %s for the Competition manager",
      async (name, from, to) => {
        const t = testConvex(modules);
        const { competitionId } = await seed2026(t);
        await setStatus(t, competitionId, from);
        const before = await competition(t, competitionId);

        await transition(t, CREATOR_2026, name, competitionId, from);

        const after = await competition(t, competitionId);
        expect(after!.status).toBe(to);
        expect(after!.updatedAt).toBeGreaterThan(before!.updatedAt);
      },
    );

    test("an Admin with no Competition role opens registration", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      await setStatus(t, competitionId, "draft");
      await seedAdmin(t);

      await transition(t, "user_admin", "openRegistration", competitionId, "draft");

      expect((await competition(t, competitionId))!.status).toBe("registration");
    });

    test.each([
      ["a stale from", "active", "start", "registration"],
      ["a skip from draft", "draft", "start", "draft"],
      ["a skip from registration", "registration", "end", "registration"],
      ["a step from ended", "active", "end", "ended"],
    ] as const)(
      "refuses invalidTransition for %s and changes nothing",
      async (_, status, name, from) => {
        const t = testConvex(modules);
        const { competitionId } = await seed2026(t);
        await setStatus(t, competitionId, status);
        const before = await competition(t, competitionId);

        expect(await refusalCode(transition(t, CREATOR_2026, name, competitionId, from))).toBe(
          "invalidTransition",
        );
        expect(await competition(t, competitionId)).toEqual(before);
      },
    );

    test("openRegistration writes no notifications", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      await setStatus(t, competitionId, "draft");
      const before = await notificationRows(t);

      await transition(t, CREATOR_2026, "openRegistration", competitionId, "draft");

      expect((await competition(t, competitionId))!.status).toBe("registration");
      expect(await notificationsSince(t, before)).toEqual([]);
    });
  });

  describe("an ended Competition", () => {
    test("refuses competitionEnded to every transition, updateDetails and updateConfiguration, and changes nothing", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      await setStatus(t, competitionId, "ended");
      const before = await competition(t, competitionId);
      const versions = await configVersionRows(t, competitionId);
      const config = await currentConfig(t, competitionId);
      config.teamSize.max = 6;
      const notifications = await notificationRows(t);

      for (const [name, from] of TRANSITIONS) {
        for (const status of ["ended", from] as const) {
          expect({
            name,
            status,
            code: await refusalCode(transition(t, CREATOR_2026, name, competitionId, status)),
          }).toEqual({ name, status, code: "competitionEnded" });
        }
      }
      expect(await refusalCode(updateDetails(t, CREATOR_2026, competitionId))).toBe(
        "competitionEnded",
      );
      expect(await refusalCode(updateConfiguration(t, CREATOR_2026, competitionId, config))).toBe(
        "competitionEnded",
      );
      expect(await competition(t, competitionId)).toEqual(before);
      expect(await configVersionRows(t, competitionId)).toEqual(versions);
      expect(await notificationsSince(t, notifications)).toEqual([]);
    });
  });

  describe("start", () => {
    test("cancels every pending join request as registrationClosed and leaves resolved ones", async () => {
      const t = testConvex(modules);
      const { competitionId, teamId } = await seed2026(t);
      await setStatus(t, competitionId, "registration");
      const pending = (await joinRequestRows(t)).map((row) => row._id);
      expect(pending).toHaveLength(2);

      const resolved = [];
      for (const status of ["accepted", "rejected"] as const) {
        const userId = await seedUser(t, `user_${status}`);
        resolved.push(
          await t.run((ctx) =>
            ctx.db.insert("joinRequests", {
              teamId,
              userId,
              competitionId,
              initiator: "user",
              status,
              expiresAt: 5000,
              respondedAt: 2000,
              respondedBy: userId,
              createdBy: userId,
              updatedAt: 2000,
            }),
          ),
        );
      }

      const notifications = await notificationRows(t);
      await transition(t, CREATOR_2026, "start", competitionId, "registration");

      for (const id of pending) {
        const row = await t.run((ctx) => ctx.db.get("joinRequests", id));
        expect(row).toMatchObject({ status: "cancelled", resolutionReason: "registrationClosed" });
        expect(row).not.toHaveProperty("respondedBy");
        expect(row).not.toHaveProperty("respondedAt");
      }
      const [accepted, rejected] = await Promise.all(
        resolved.map((id) => t.run((ctx) => ctx.db.get("joinRequests", id))),
      );
      expect(accepted!.status).toBe("accepted");
      expect(rejected!.status).toBe("rejected");
      for (const row of [accepted, rejected]) expect(row).not.toHaveProperty("resolutionReason");

      const notified = new Set(
        (await notificationsSince(t, notifications)).map((row) => row.userId),
      );
      for (const handle of ["requester", "invitee", "user_accepted", "user_rejected"]) {
        const clerkUserId = handle.startsWith("user_")
          ? handle
          : fixtureClerkUserId("2026", handle as "requester" | "invitee");
        expect({ handle, notified: notified.has(await userIdOf(t, clerkUserId)) }).toEqual({
          handle,
          notified: false,
        });
      }
    });

    test("notifies each live TeamMember once, but not the manager or a former member", async () => {
      const t = testConvex(modules);
      const { competitionId, teamId } = await seed2026(t);
      await setStatus(t, competitionId, "registration");
      const manager = await userIdOf(t, CREATOR_2026);
      const captain = await userIdOf(t, CAPTAIN_2026);
      const member = await userIdOf(t, MEMBER_2026);
      const secondTeam = await seedTeam(t, competitionId, manager);
      await seedTeamMember(t, secondTeam, competitionId, manager);
      const former = await seedUser(t, "user_former");
      await seedTeamMember(t, teamId, competitionId, former, { leftAt: 2000 });
      const before = await notificationRows(t);

      await transition(t, CREATOR_2026, "start", competitionId, "registration");

      const rows = await notificationsSince(t, before);
      expect(rows.map((row) => row.userId).sort()).toEqual([captain, member].sort());
      for (const row of rows) {
        expect(row).toMatchObject({
          event: { kind: "competitionStarted" },
          competitionId,
          actorId: manager,
        });
      }
    });

    test("queues a push for a Player whose token was recorded before", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      await setStatus(t, competitionId, "registration");
      const member = await userIdOf(t, MEMBER_2026);
      await t.run((ctx) =>
        pushNotifications.recordToken(ctx, {
          userId: member,
          pushToken: "ExponentPushToken[member]",
        }),
      );

      await transition(t, CREATOR_2026, "start", competitionId, "registration");

      const pushes = await t.run((ctx) =>
        pushNotifications.getNotificationsForUser(ctx, { userId: member }),
      );
      expect(pushes).toHaveLength(1);
    });
  });

  describe("end", () => {
    // Every table but the two `end` writes, so a test can show nothing else moved.
    function otherTables(t: T) {
      return t.run(async (ctx) => {
        const rows: Partial<Record<TableNames, unknown[]>> = {};
        for (const table of Object.keys(schema.tables) as TableNames[]) {
          if (table === "notifications" || table === "competitions") continue;
          rows[table] = await ctx.db.query(table).collect();
        }
        return rows;
      });
    }

    // The fixture Team, a second Team tied with it through an Adjustment, and a
    // third with no ledger rows; each with a live member. The manager plays on
    // the second, a former member left the first, and a soft-deleted Team keeps
    // a live stint.
    async function seedEnding(t: T) {
      const { competitionId, teamId } = await seed2026(t);
      const manager = await userIdOf(t, CREATOR_2026);
      const standings = await as(t, CREATOR_2026).query(api.standings.forCompetition, {
        competitionId,
      });
      const fixtureTotal = only(
        standings.rows.filter((row) => row.teamId === teamId),
        "fixture Team row",
      ).total;
      expect(fixtureTotal).not.toBe(0);

      const tied = await seedTeam(t, competitionId, manager, { name: "Tied Team" });
      const tiedPlayer = await seedUser(t, "user_tied");
      await seedTeamMember(t, tied, competitionId, tiedPlayer);
      await seedTeamMember(t, tied, competitionId, manager);
      await t.run((ctx) =>
        writeAdjustment(ctx, {
          competitionId,
          teamId: tied,
          amount: fixtureTotal,
          reason: "Level with the fixture Team.",
          createdBy: manager,
        }),
      );

      const empty = await seedTeam(t, competitionId, manager, { name: "Empty Team" });
      const emptyPlayer = await seedUser(t, "user_empty");
      await seedTeamMember(t, empty, competitionId, emptyPlayer);

      const former = await seedUser(t, "user_former");
      await seedTeamMember(t, teamId, competitionId, former, { leftAt: 2000 });

      const deletedTeam = await seedTeam(t, competitionId, manager, {
        name: "Gone Team",
        deletedAt: 2000,
      });
      const deletedTeamPlayer = await seedUser(t, "user_gone");
      await seedTeamMember(t, deletedTeam, competitionId, deletedTeamPlayer);

      return {
        competitionId,
        manager,
        former,
        deletedTeamPlayer,
        members: new Map<Id<"users">, Id<"teams">>([
          [await userIdOf(t, CAPTAIN_2026), teamId],
          [await userIdOf(t, MEMBER_2026), teamId],
          [tiedPlayer, tied],
          [emptyPlayer, empty],
        ]),
        teams: { fixture: teamId, tied, empty },
      };
    }

    test("tells each live member of each live Team their Team's final rank and total", async () => {
      const t = testConvex(modules);
      const { competitionId, manager, members, teams } = await seedEnding(t);
      const before = await notificationRows(t);

      await transition(t, CREATOR_2026, "end", competitionId, "active");

      const { rows: standings } = await as(t, CREATOR_2026).query(api.standings.forCompetition, {
        competitionId,
      });
      const standingOf = (teamId: Id<"teams">) =>
        only(
          standings.filter((row) => row.teamId === teamId),
          "standings row",
        );
      expect(standingOf(teams.fixture).rank).toBe(1);
      expect(standingOf(teams.tied).rank).toBe(1);
      expect(standingOf(teams.tied).total).toBe(standingOf(teams.fixture).total);
      expect(standingOf(teams.empty)).toMatchObject({ rank: 3, total: 0 });

      const rows = await notificationsSince(t, before);
      expect(rows.map((row) => row.userId).sort()).toEqual([...members.keys()].sort());
      for (const row of rows) {
        const teamId = members.get(row.userId)!;
        const { rank, total } = standingOf(teamId);
        expect(row).toMatchObject({
          event: { kind: "competitionEnded", teamId, rank, teamTotal: total },
          competitionId,
          actorId: manager,
        });
      }
    });

    test("tells no former member, no member of a deleted Team and not the manager", async () => {
      const t = testConvex(modules);
      const { competitionId, manager, former, deletedTeamPlayer } = await seedEnding(t);
      const before = await notificationRows(t);

      await transition(t, CREATOR_2026, "end", competitionId, "active");

      const notified = new Set((await notificationsSince(t, before)).map((row) => row.userId));
      expect(notified.has(former)).toBe(false);
      expect(notified.has(deletedTeamPlayer)).toBe(false);
      expect(notified.has(manager)).toBe(false);
    });

    test("writes only competitionEnded notifications and the Competition's status", async () => {
      const t = testConvex(modules);
      const { competitionId, members } = await seedEnding(t);
      const before = await notificationRows(t);
      const others = await otherTables(t);

      await transition(t, CREATOR_2026, "end", competitionId, "active");

      const rows = await notificationsSince(t, before);
      expect(rows).toHaveLength(members.size);
      for (const row of rows) expect(row.event.kind).toBe("competitionEnded");
      expect(await otherTables(t)).toEqual(others);
    });

    test("queues a push for a Player whose token was recorded before", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      await setStatus(t, competitionId, "active");
      const member = await userIdOf(t, MEMBER_2026);
      await t.run((ctx) =>
        pushNotifications.recordToken(ctx, {
          userId: member,
          pushToken: "ExponentPushToken[member]",
        }),
      );

      await transition(t, CREATOR_2026, "end", competitionId, "active");

      const pushes = await t.run((ctx) =>
        pushNotifications.getNotificationsForUser(ctx, { userId: member }),
      );
      expect(pushes).toHaveLength(1);
    });
  });

  describe("updateDetails", () => {
    test("writes the trimmed name, description and four dates, and bumps updatedAt", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const before = await competition(t, competitionId);

      await updateDetails(t, CREATOR_2026, competitionId, { name: "  Urban Legends Autumn  " });

      const after = await competition(t, competitionId);
      expect(after).toMatchObject(DETAILS);
      expect(after!.updatedAt).toBeGreaterThan(before!.updatedAt);
      expect(after!.config).toEqual(before!.config);
      expect(after!.status).toBe(before!.status);
    });

    test("saves its own name in another case or with surrounding spaces", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const { name } = (await competition(t, competitionId))!;

      for (const own of [name.toUpperCase(), `  ${name}  `]) {
        await updateDetails(t, CREATOR_2026, competitionId, { name: own });
        expect((await competition(t, competitionId))!.name).toBe(own.trim());
      }
    });

    test("refuses nameTaken for another Competition's name and writes nothing", async () => {
      const t = testConvex(modules);
      const { c2025, c2026 } = await seed(t);
      const taken = (await competition(t, c2025))!.name;
      const before = await competition(t, c2026);

      for (const name of [taken, ` ${taken.toLowerCase()} `]) {
        expect({
          name,
          code: await refusalCode(updateDetails(t, CREATOR_2026, c2026, { name })),
        }).toEqual({ name, code: "nameTaken" });
      }
      expect(await competition(t, c2026)).toEqual(before);
    });

    test.each([
      [
        "registration closes before it opens",
        { registrationClosesAt: DETAILS.registrationOpensAt - 1 },
      ],
      ["it ends before it starts", { endsAt: DETAILS.startsAt - 1 }],
    ])("refuses invalidDates when %s and writes nothing", async (_, dates) => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const before = await competition(t, competitionId);

      expect(await refusalCode(updateDetails(t, CREATOR_2026, competitionId, dates))).toBe(
        "invalidDates",
      );
      expect(await competition(t, competitionId)).toEqual(before);
    });

    test("rejects a name that trims to empty, not as a Refusal, and writes nothing", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const before = await competition(t, competitionId);

      const error = await updateDetails(t, CREATOR_2026, competitionId, { name: "   " }).catch(
        (e: unknown) => e,
      );
      expect(error).not.toBeInstanceOf(ConvexError);
      expect(error).toHaveProperty("message", expect.stringMatching(/needs a name/));
      expect(await competition(t, competitionId)).toEqual(before);
    });
  });

  describe("lifecycleWarnings", () => {
    test("names the live Teams below the minimum and counts pending Entries and MissionClaims", async () => {
      const t = testConvex(modules);
      const { competitionId, teamId } = await seed2026(t);
      expect((await competition(t, competitionId))!.config.teamSize.min).toBe(3);
      const captain = await userIdOf(t, CAPTAIN_2026);

      const expected = { teamsBelowMinimum: [{ teamId, name: "Night Owls", memberCount: 2 }] };
      expect(await lifecycleWarnings(t, CREATOR_2026, competitionId)).toEqual({
        ...expected,
        pendingEntries: 0,
        pendingMissionClaims: 0,
      });

      // A former member does not count, and a soft-deleted Team never appears,
      // even with a live stint left on it.
      const former = await seedUser(t, "user_former");
      await seedTeamMember(t, teamId, competitionId, former, { leftAt: 2000 });
      const deletedTeam = await seedTeam(t, competitionId, captain, {
        name: "Gone",
        deletedAt: 2000,
      });
      await seedTeamMember(t, deletedTeam, competitionId, await seedUser(t, "user_stranded"));
      await t.run(async (ctx) => {
        await ctx.db.insert("entries", {
          teamId,
          competitionId,
          tier: "regular",
          occurredAt: 1000,
          status: "pending",
          createdBy: captain,
          updatedAt: 1000,
        });
        const mission = await ctx.db.query("missions").first();
        await ctx.db.insert("missionClaims", {
          missionId: mission!._id,
          teamId,
          competitionId,
          initiator: "team",
          status: "pending",
          linkedEntryIds: [],
          createdBy: captain,
          updatedAt: 1000,
        });
      });

      expect(await lifecycleWarnings(t, CREATOR_2026, competitionId)).toEqual({
        ...expected,
        pendingEntries: 1,
        pendingMissionClaims: 1,
      });
    });

    test("a freshly created Competition has no warnings", async () => {
      const t = testConvex(modules);
      await seedAdmin(t);
      const competitionId = await as(t, "user_admin").mutation(api.competitions.create, {
        ...DETAILS,
        start: { blank: true },
      });

      expect(await lifecycleWarnings(t, "user_admin", competitionId)).toEqual({
        teamsBelowMinimum: [],
        pendingEntries: 0,
        pendingMissionClaims: 0,
      });
    });
  });

  describe("updateConfiguration", () => {
    // The same value with every object's keys in reverse insertion order.
    function reversedKeys<V>(value: V): V {
      if (Array.isArray(value)) return value.map(reversedKeys) as V;
      if (typeof value !== "object" || value === null) return value;
      return Object.fromEntries(
        Object.entries(value)
          .reverse()
          .map(([key, inner]) => [key, reversedKeys(inner)]),
      ) as V;
    }

    test("saves a changed config as the next version, written by the caller", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const before = await competition(t, competitionId);
      const config = await currentConfig(t, competitionId);
      config.teamSize.max = 6;

      expect(await updateConfiguration(t, CREATOR_2026, competitionId, config)).toBe(2);

      const after = await competition(t, competitionId);
      expect(after!.configVersion).toBe(2);
      expect(after!.config).toEqual(config);
      expect(after!.updatedAt).toBeGreaterThan(before!.updatedAt);
      const v2 = (await configVersionRows(t, competitionId)).find((row) => row.version === 2);
      expect(v2!.config).toEqual(after!.config);
      expect(v2!.createdBy).toBe(await userIdOf(t, CREATOR_2026));
    });

    test("writes nothing for an unchanged config, whatever its key order", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const before = await configState(t, competitionId);
      const config = await currentConfig(t, competitionId);

      for (const same of [config, reversedKeys(config)]) {
        expect(await updateConfiguration(t, CREATOR_2026, competitionId, same)).toBe(1);
        expect(await configState(t, competitionId)).toEqual(before);
      }
    });

    test("refuses configurationConflict with the current version for a stale expectedVersion, changed or not", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const before = await configState(t, competitionId);
      const unchanged = await currentConfig(t, competitionId);
      const changed = await currentConfig(t, competitionId);
      changed.teamSize.max = 6;

      for (const config of [unchanged, changed]) {
        expect(
          await refusalData(updateConfiguration(t, CREATOR_2026, competitionId, config, 0)),
        ).toEqual({ code: "configurationConflict", currentVersion: 1 });
      }
      expect(await configState(t, competitionId)).toEqual(before);
    });

    test("refuses invalidConfiguration with every issue and writes nothing", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const before = await configState(t, competitionId);
      const config = await currentConfig(t, competitionId);
      config.teamSize = { min: 4, max: 2 };
      const issues = configurationIssues(config);
      expect(issues).not.toEqual([]);

      expect(
        await refusalData(updateConfiguration(t, CREATOR_2026, competitionId, config)),
      ).toEqual({ code: "invalidConfiguration", issues });
      expect(await configState(t, competitionId)).toEqual(before);
    });

    test("changes the timezone of a draft only", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const config = await currentConfig(t, competitionId);
      config.timezone = "America/New_York";

      await setStatus(t, competitionId, "registration");
      const before = await configState(t, competitionId);
      expect(await refusalCode(updateConfiguration(t, CREATOR_2026, competitionId, config))).toBe(
        "timezoneLocked",
      );
      expect(await configState(t, competitionId)).toEqual(before);

      await setStatus(t, competitionId, "draft");
      await updateConfiguration(t, CREATOR_2026, competitionId, config);
      expect((await competition(t, competitionId))!.config.timezone).toBe("America/New_York");
    });

    test("refuses tierInUse to removing a Tier a live Entry holds, until that Entry is deleted", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const entry = await t.run((ctx) =>
        ctx.db
          .query("entries")
          .withIndex("by_competition_and_status", (q) =>
            q.eq("competitionId", competitionId).eq("status", "approved"),
          )
          .unique(),
      );
      expect(entry!.tier).toBe("regular");
      const withoutRegular = await currentConfig(t, competitionId);
      withoutRegular.scoring.tiers = withoutRegular.scoring.tiers.filter(
        (tier) => tier.key !== "regular",
      );

      const before = await configState(t, competitionId);
      expect(
        await refusalCode(updateConfiguration(t, CREATOR_2026, competitionId, withoutRegular)),
      ).toBe("tierInUse");
      expect(await configState(t, competitionId)).toEqual(before);

      // The key kept, its label and points may change.
      const relabelled = await currentConfig(t, competitionId);
      relabelled.scoring.tiers[0] = {
        key: "regular",
        label: "Everyday",
        points: { individual: 4, group: 40 },
      };
      await updateConfiguration(t, CREATOR_2026, competitionId, relabelled);

      // No Entry holds `urbanSports`.
      const withoutUrbanSports = await currentConfig(t, competitionId);
      withoutUrbanSports.scoring.tiers = withoutUrbanSports.scoring.tiers.filter(
        (tier) => tier.key !== "urbanSports",
      );
      await updateConfiguration(t, CREATOR_2026, competitionId, withoutUrbanSports, 2);
      expect((await competition(t, competitionId))!.configVersion).toBe(3);

      await t.run((ctx) => ctx.db.patch(entry!._id, { status: "deleted" }));
      const onlyUrbanSports = await currentConfig(t, competitionId);
      onlyUrbanSports.scoring.tiers = [PRESETS["2026"].config.scoring.tiers[1]!];
      await updateConfiguration(t, CREATOR_2026, competitionId, onlyUrbanSports, 3);
      expect((await competition(t, competitionId))!.config.scoring.tiers).toEqual([
        PRESETS["2026"].config.scoring.tiers[1],
      ]);
    });

    test("restores an earlier version by resubmitting its snapshot as a new version", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const changed = await currentConfig(t, competitionId);
      changed.teamSize.max = 6;
      await updateConfiguration(t, CREATOR_2026, competitionId, changed);

      const v1 = await getVersion(t, CREATOR_2026, competitionId, 1);
      await updateConfiguration(t, CREATOR_2026, competitionId, v1.config, 2);

      expect((await competition(t, competitionId))!.configVersion).toBe(3);
      const rows = await configVersionRows(t, competitionId);
      expect(rows.find((row) => row.version === 3)!.config).toEqual(
        rows.find((row) => row.version === 1)!.config,
      );
    });

    test("a Reviewer is forbidden updateConfiguration and both version reads", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      await seedReviewer(t, competitionId);
      const before = await configState(t, competitionId);
      const config = await currentConfig(t, competitionId);
      config.teamSize.max = 6;

      const calls = {
        updateConfiguration: () => updateConfiguration(t, "user_reviewer", competitionId, config),
        list: () => listVersions(t, "user_reviewer", competitionId),
        get: () => getVersion(t, "user_reviewer", competitionId, 1),
      };
      for (const [name, call] of Object.entries(calls)) {
        expect({ name, code: await refusalCode(call()) }).toEqual({ name, code: "forbidden" });
      }
      expect(await configState(t, competitionId)).toEqual(before);
    });
  });

  describe("configVersions", () => {
    test("lists every version newest first, and gets one with its config", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      const original = await currentConfig(t, competitionId);
      for (const [max, expectedVersion] of [
        [6, 1],
        [7, 2],
      ] as const) {
        const config = await currentConfig(t, competitionId);
        config.teamSize.max = max;
        await updateConfiguration(t, CREATOR_2026, competitionId, config, expectedVersion);
      }

      const rows = await listVersions(t, CREATOR_2026, competitionId);
      expect(rows.map((row) => row.version)).toEqual([3, 2, 1]);
      for (const row of rows) {
        expect(row).toEqual({
          version: row.version,
          createdAt: expect.any(Number),
          author: { displayName: expect.any(String) },
        });
      }

      const v1 = await getVersion(t, CREATOR_2026, competitionId, 1);
      expect(v1).toEqual({
        version: 1,
        createdAt: rows[2]!.createdAt,
        author: rows[2]!.author,
        config: original,
      });
    });

    test("shows a deleted author as the Deleted User marker", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);
      await seedAdmin(t);
      const config = await currentConfig(t, competitionId);
      config.teamSize.max = 6;
      await updateConfiguration(t, "user_admin", competitionId, config);
      const admin = await userIdOf(t, "user_admin");
      await t.run((ctx) => ctx.db.patch(admin, { deletedAt: 2000 }));

      const [v2] = await listVersions(t, CREATOR_2026, competitionId);
      expect(v2).toEqual({ version: 2, createdAt: expect.any(Number), author: { deleted: true } });
      expect((await getVersion(t, CREATOR_2026, competitionId, 2)).author).toEqual({
        deleted: true,
      });
    });

    test.each(["draft", "ended"] as const)(
      "reads the versions of a %s Competition",
      async (status) => {
        const t = testConvex(modules);
        const { competitionId } = await seed2026(t);
        await setStatus(t, competitionId, status);

        expect((await listVersions(t, CREATOR_2026, competitionId)).map((r) => r.version)).toEqual([
          1,
        ]);
        expect((await getVersion(t, CREATOR_2026, competitionId, 1)).version).toBe(1);
      },
    );

    test("refuses notFound for a version that does not exist", async () => {
      const t = testConvex(modules);
      const { competitionId } = await seed2026(t);

      expect(await refusalCode(getVersion(t, CREATOR_2026, competitionId, 2))).toBe("notFound");
    });
  });

  test("a Reviewer and a Player are forbidden every management function", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed2026(t);
    await setStatus(t, competitionId, "registration");
    await seedReviewer(t, competitionId);
    const before = await competition(t, competitionId);
    const notifications = await notificationRows(t);

    for (const caller of ["user_reviewer", MEMBER_2026]) {
      const calls = {
        updateDetails: () => updateDetails(t, caller, competitionId),
        openRegistration: () => transition(t, caller, "openRegistration", competitionId, "draft"),
        start: () => transition(t, caller, "start", competitionId, "registration"),
        end: () => transition(t, caller, "end", competitionId, "active"),
        lifecycleWarnings: () => lifecycleWarnings(t, caller, competitionId),
      };
      for (const [name, call] of Object.entries(calls)) {
        expect({ caller, name, code: await refusalCode(call()) }).toEqual({
          caller,
          name,
          code: "forbidden",
        });
      }
    }
    expect(await competition(t, competitionId)).toEqual(before);
    expect(await notificationsSince(t, notifications)).toEqual([]);
  });
});
