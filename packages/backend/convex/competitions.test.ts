import { BLANK_CONFIGURATION } from "@urban-legends/domain";
import { convexTest, type TestConvex } from "convex-test";
import type { FunctionArgs } from "convex/server";
import { ConvexError } from "convex/values";
import { describe, expect, test } from "vitest";

import { type SeededRow, seedSeasonFixture } from "../testing/seasonFixtures";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
    const { c2026, team2026 } = await seed(t);

    expect(await rowFor(t, MEMBER_2026, c2026)).toMatchObject({
      membership: "player",
      teamId: team2026,
    });
  });

  test("a Reviewer is a Spectator with competitionRole and no systemRoles", async () => {
    const t = convexTest(schema, modules);
    const { c2026 } = await seed(t);
    await seedReviewer(t, c2026);

    const { systemRoles } = await list(t, "user_reviewer");
    expect(systemRoles).toEqual([]);
    const row = await rowFor(t, "user_reviewer", c2026);
    expect(row).toMatchObject({ membership: "spectator", competitionRole: "reviewer" });
    expect(row).not.toHaveProperty("teamId");
  });

  test("the 2026 creator's row names competition_manager", async () => {
    const t = convexTest(schema, modules);
    const { c2026 } = await seed(t);

    expect(await rowFor(t, CREATOR_2026, c2026)).toMatchObject({
      membership: "spectator",
      competitionRole: "competition_manager",
    });
    expect((await list(t, CREATOR_2026)).systemRoles).toEqual(["organizer"]);
  });

  test("an Admin sees every row, drafts included, each as a Spectator with no role", async () => {
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    };
  }

  test("null for a deleted id and for a string that is no id", async () => {
    const t = convexTest(schema, modules);
    const gone = await seedCompetition(t, "active");
    await t.run((ctx) => ctx.db.delete("competitions", gone));

    expect(await get(t, gone)).toBeNull();
    expect(await get(t, "not-an-id")).toBeNull();
  });

  test("null for a draft to a signed-out caller, a plain User, another manager and a Reviewer", async () => {
    const t = convexTest(schema, modules);
    const { c2026 } = await seed(t);
    await makeDraft(t, c2026);
    await seedReviewer(t, c2026);
    await seedUser(t, "user_plain");

    for (const caller of [undefined, "user_plain", CREATOR_2025, "user_reviewer"]) {
      expect({ caller, result: await get(t, c2026, caller) }).toEqual({ caller, result: null });
    }
  });

  test("an active Competition to a signed-out caller, and the draft to its manager and an Admin", async () => {
    const t = convexTest(schema, modules);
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

  async function refusalCode(promise: Promise<unknown>) {
    try {
      await promise;
    } catch (error) {
      expect(error).toBeInstanceOf(ConvexError);
      return (error as ConvexError<{ code: string }>).data.code;
    }
    throw new Error("expected a refusal");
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
      const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
    await seedOrganizer(t, "user_organizer");

    const error = await create(t, "user_organizer", { name: "   " }).catch((e: unknown) => e);
    expect(error).not.toBeInstanceOf(ConvexError);
    expect(error).toHaveProperty("message", expect.stringMatching(/needs a name/));
    expect(await competitionRows(t)).toEqual([]);
  });

  test.each([
    ["registration closes before it opens", { registrationClosesAt: DATES.registrationOpensAt - 1 }],
    ["registration closes as it opens", { registrationClosesAt: DATES.registrationOpensAt }],
    ["it ends before it starts", { endsAt: DATES.startsAt - 1 }],
    ["it ends as it starts", { endsAt: DATES.startsAt }],
  ])("refuses invalidDates when %s and writes nothing", async (_, dates) => {
    const t = convexTest(schema, modules);
    await seedOrganizer(t, "user_organizer");

    expect(await refusalCode(create(t, "user_organizer", dates))).toBe("invalidDates");
    expect(await competitionRows(t)).toEqual([]);
  });

  test("refuses forbidden to a User with no System role and to a revoked Organizer", async () => {
    const t = convexTest(schema, modules);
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
