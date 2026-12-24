import { rankStandings } from "@urban-legends/domain";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { awardEntry, awardMissionClaim, reverseSource, writeAdjustment } from "./ledger";
import { PRESETS } from "./presets";
import { softDeleteTeam } from "./teams";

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

// MissionClaim and Adjustment rows stamp `Date.now()`: both run on faked timers.
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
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

// Everything but the `shareIndex` awardEntry adds per row.
const BASIS = {
  configVersion: 1,
  tierKey: "t1",
  tierPoints: 100,
  groupQualified: true,
  fulfilledCount: 3,
  teamSize: 3,
};

// Seed helpers stay in this file: a non-test module under convex/ would be
// bundled by Convex. Ledger rows go through the convex/ledger.ts writers only:
// the Standings reads look at the aggregate, which a raw insert never reaches.
function seedUser(
  t: TestBackend,
  clerkUserId: string,
  extra: Partial<Pick<Doc<"users">, "deletedAt" | "firstName">> = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000, ...extra }),
  );
}

function seedCompetition(
  t: TestBackend,
  createdBy: Id<"users">,
  status: Doc<"competitions">["status"],
  extra: Partial<Pick<Doc<"competitions">, "startsAt" | "endsAt" | "config">> = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name: `Urban Legends (${status})`,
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
      ...extra,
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
  role: Doc<"teamMembers">["role"],
  extra: { leftAt?: number } = {},
) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    return ctx.db.insert("teamMembers", {
      teamId,
      userId,
      competitionId: team!.competitionId,
      role,
      joinedAt: 1000,
      createdBy: userId,
      updatedAt: 1000,
      ...extra,
    });
  });
}

async function seedSystemRole(
  t: TestBackend,
  userId: Id<"users">,
  role: Doc<"systemRoles">["role"],
) {
  await t.run((ctx) =>
    ctx.db.insert("systemRoles", { userId, role, createdBy: userId, updatedAt: 1000 }),
  );
}

async function seedCompetitionRole(
  t: TestBackend,
  userId: Id<"users">,
  competitionId: Id<"competitions">,
  role: Doc<"competitionRoles">["role"],
) {
  await t.run((ctx) =>
    ctx.db.insert("competitionRoles", {
      userId,
      competitionId,
      role,
      createdBy: userId,
      updatedAt: 1000,
    }),
  );
}

// An approved Entry and one Participation per roster member, inserted in roster
// order, so each recipient sits at its roster index.
function seedEntry(
  t: TestBackend,
  teamId: Id<"teams">,
  roster: Id<"users">[],
  occurredAt = 1_700_100_000_000,
) {
  return t.run(async (ctx) => {
    const team = (await ctx.db.get("teams", teamId))!;
    const entryId = await ctx.db.insert("entries", {
      teamId,
      competitionId: team.competitionId,
      tier: "t1",
      occurredAt,
      status: "approved",
      createdBy: roster[0]!,
      updatedAt: 1000,
    });
    const recipients: { userId: Id<"users">; participationId: Id<"participations"> }[] = [];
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

// One Adjustment row, Team-wide unless `userId` is given.
function adjust(
  t: TestBackend,
  teamId: Id<"teams">,
  amount: number,
  { userId, createdBy }: { userId?: Id<"users">; createdBy: Id<"users"> },
) {
  return t.run(async (ctx) => {
    const team = (await ctx.db.get("teams", teamId))!;
    return writeAdjustment(ctx, {
      competitionId: team.competitionId,
      teamId,
      ...(userId !== undefined && { userId }),
      amount,
      reason: "Adjusted by hand.",
      createdBy,
    });
  });
}

function ledgerRows(t: TestBackend) {
  return t.run((ctx) => ctx.db.query("ledger").collect());
}

// Summed by hand from the rows themselves, never from the aggregate.
function handSum(rows: Doc<"ledger">[], keep: (row: Doc<"ledger">) => boolean) {
  return rows.filter(keep).reduce((total, row) => total + row.amount, 0);
}

// The real soft-delete, which also ends every live stint on the Team.
function softDelete(t: TestBackend, teamId: Id<"teams">, deletedBy: Id<"users">) {
  return t.run(async (ctx) =>
    softDeleteTeam(
      // `run` gives no `event`, which only the builders add.
      { ...ctx, event: { set: () => {}, add: () => {}, queue: () => {} } },
      (await ctx.db.get("teams", teamId))!,
      deletedBy,
      2000,
      "team_deleted",
    ),
  );
}

function as(t: TestBackend, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

// A Competition in `status` with its manager and the Teams Alpha, Bravo and
// Charlie, none with a ledger row yet.
async function seedCompetitionWithTeams(
  t: TestBackend,
  status: Doc<"competitions">["status"] = "active",
) {
  const managerId = await seedUser(t, "user_manager");
  const competitionId = await seedCompetition(t, managerId, status);
  await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
  const alpha = await seedTeam(t, competitionId, managerId, "Alpha");
  const bravo = await seedTeam(t, competitionId, managerId, "Bravo");
  const charlie = await seedTeam(t, competitionId, managerId, "Charlie");
  return { managerId, competitionId, alpha, bravo, charlie };
}

// Every kind of ledger row across the three Teams: an Entry of 100 across
// Alpha's three, a User-targeted Adjustment on Alpha, a Mission award and a
// Team-wide -20 on Bravo, and an Entry on Charlie reversed, leaving its +5.
// Alpha 107, Bravo 30, Charlie 5.
async function seedMixedStandings(t: TestBackend) {
  const world = await seedCompetitionWithTeams(t);
  const createdBy = world.managerId;
  const a = [
    await seedUser(t, "user_a1"),
    await seedUser(t, "user_a2"),
    await seedUser(t, "user_a3"),
  ];
  const c = [await seedUser(t, "user_c1"), await seedUser(t, "user_c2")];
  const entryA = await seedEntry(t, world.alpha, a);
  const entryC = await seedEntry(t, world.charlie, c);
  const claim = await seedClaim(t, world.bravo, createdBy);

  await t.run(async (ctx) => {
    await awardEntry(ctx, { ...entryA, points: 100, basis: BASIS, createdBy });
    await awardEntry(ctx, { ...entryC, points: 60, basis: BASIS, createdBy });
    await awardMissionClaim(ctx, { claim, points: 50, createdBy });
    await reverseSource(
      ctx,
      { kind: "entry", entryId: entryC.entry._id },
      { reason: "Rejected on appeal.", createdBy },
    );
  });
  await adjust(t, world.alpha, 7, { userId: a[1]!, createdBy });
  await adjust(t, world.bravo, -20, { createdBy });
  await adjust(t, world.charlie, 5, { createdBy });

  return world;
}

describe("standings.forCompetition", () => {
  test("totals every live Team's ledger rows and ranks them", async () => {
    const t = testConvex(modules);
    const { competitionId, alpha, bravo, charlie } = await seedMixedStandings(t);

    const result = await t.query(api.standings.forCompetition, { competitionId });

    const rows = await ledgerRows(t);
    const teams = [
      { teamId: alpha, name: "Alpha" },
      { teamId: bravo, name: "Bravo" },
      { teamId: charlie, name: "Charlie" },
    ];
    expect(result.rows).toEqual(
      rankStandings(
        teams.map((team) => ({
          ...team,
          total: handSum(rows, (row) => row.teamId === team.teamId),
        })),
      ),
    );
    expect(result).toEqual({
      final: false,
      rows: [
        { teamId: alpha, name: "Alpha", total: 107, rank: 1 },
        { teamId: bravo, name: "Bravo", total: 30, rank: 2, gapToNext: 77 },
        { teamId: charlie, name: "Charlie", total: 5, rank: 3, gapToNext: 25 },
      ],
    });
  });

  test("leaves a soft-deleted Team out and closes the ranks up", async () => {
    const t = testConvex(modules);
    const { competitionId, alpha, bravo, charlie } = await seedMixedStandings(t);
    await t.run((ctx) => ctx.db.patch(alpha, { deletedAt: 2000 }));

    const result = await t.query(api.standings.forCompetition, { competitionId });

    expect(result.rows.map((row) => row.teamId)).not.toContain(alpha);
    expect(result.rows).toEqual([
      { teamId: bravo, name: "Bravo", total: 30, rank: 1 },
      { teamId: charlie, name: "Charlie", total: 5, rank: 2, gapToNext: 25 },
    ]);
    expect(handSum(await ledgerRows(t), (row) => row.teamId === alpha)).toBe(107);
  });

  test("lists a live Team with no ledger rows on 0", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, alpha, bravo, charlie } = await seedCompetitionWithTeams(t);
    await adjust(t, alpha, 10, { createdBy: managerId });

    const { rows } = await t.query(api.standings.forCompetition, { competitionId });

    expect(rows).toEqual([
      { teamId: alpha, name: "Alpha", total: 10, rank: 1 },
      { teamId: bravo, name: "Bravo", total: 0, rank: 2, gapToNext: 10 },
      { teamId: charlie, name: "Charlie", total: 0, rank: 2, gapToNext: 0 },
    ]);
  });

  test("ranks every Team of a registration Competition first on 0", async () => {
    const t = testConvex(modules);
    const { competitionId, alpha, bravo, charlie } = await seedCompetitionWithTeams(
      t,
      "registration",
    );

    const { rows } = await t.query(api.standings.forCompetition, { competitionId });

    expect(rows).toEqual([
      { teamId: alpha, name: "Alpha", total: 0, rank: 1 },
      { teamId: bravo, name: "Bravo", total: 0, rank: 1 },
      { teamId: charlie, name: "Charlie", total: 0, rank: 1 },
    ]);
  });

  test.each<[Doc<"competitions">["status"], boolean]>([
    ["registration", false],
    ["active", false],
    ["ended", true],
  ])("a %s Competition's Standings are final: %p", async (status, final) => {
    const t = testConvex(modules);
    const { competitionId } = await seedCompetitionWithTeams(t, status);

    expect((await t.query(api.standings.forCompetition, { competitionId })).final).toBe(final);
  });

  test("refuses a draft to a signed-out caller and to a User holding nothing", async () => {
    const t = testConvex(modules);
    const managerId = await seedUser(t, "user_manager");
    const competitionId = await seedCompetition(t, managerId, "draft");
    await seedUser(t, "user_player");

    expect(await refusalCode(t.query(api.standings.forCompetition, { competitionId }))).toBe(
      "notFound",
    );
    expect(
      await refusalCode(
        as(t, "user_player").query(api.standings.forCompetition, { competitionId }),
      ),
    ).toBe("notFound");
  });

  test("shows a draft to its manager and to an Admin", async () => {
    const t = testConvex(modules);
    const managerId = await seedUser(t, "user_manager");
    const competitionId = await seedCompetition(t, managerId, "draft");
    await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
    await seedSystemRole(t, await seedUser(t, "user_admin"), "admin");

    for (const caller of ["user_manager", "user_admin"]) {
      expect(await as(t, caller).query(api.standings.forCompetition, { competitionId })).toEqual({
        final: false,
        rows: [],
      });
    }
  });

  test("answers a signed-out caller for a Competition past draft", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedMixedStandings(t);

    const { rows } = await t.query(api.standings.forCompetition, { competitionId });

    expect(rows.map((row) => row.total)).toEqual([107, 30, 5]);
  });

  test("reads a new ledger row on the next query", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, bravo } = await seedMixedStandings(t);
    const before = await t.query(api.standings.forCompetition, { competitionId });

    await adjust(t, bravo, 11, { createdBy: managerId });
    const after = await t.query(api.standings.forCompetition, { competitionId });

    const bravoTotal = (result: typeof before) =>
      result.rows.find((row) => row.teamId === bravo)!.total;
    expect(bravoTotal(before)).toBe(30);
    expect(bravoTotal(after)).toBe(41);
  });
});

// One User per name, named in id order: the smallest id takes `names[0]`. The
// ids come back in that same order.
async function seedNamedByIdOrder(t: TestBackend, prefix: string, names: string[]) {
  const ids: Id<"users">[] = [];
  for (const index of names.keys()) ids.push(await seedUser(t, `${prefix}_${index}`));
  ids.sort();
  await t.run(async (ctx) => {
    for (const [index, userId] of ids.entries()) {
      await ctx.db.patch(userId, { firstName: names[index]! });
    }
  });
  return ids;
}

// Alpha's history. Cara captains, Milo and Ivy are members, Rae left and
// rejoined, Finn left with points and Zoe left with hers reversed. An Entry of
// 90 splits 30 each across Cara, Milo and Finn; the Team has a Mission award of
// 50 and a Team-wide +15; Rae has +12 and +8 targeted, one per stint. Bravo's
// +3 must not leak in.
async function seedTeamHistory(t: TestBackend) {
  const world = await seedCompetitionWithTeams(t);
  const { alpha, bravo, managerId: createdBy } = world;
  const cara = await seedUser(t, "user_cara", { firstName: "Cara" });
  const milo = await seedUser(t, "user_milo", { firstName: "Milo" });
  const ivy = await seedUser(t, "user_ivy", { firstName: "Ivy" });
  const rae = await seedUser(t, "user_rae", { firstName: "Rae" });
  const finn = await seedUser(t, "user_finn", { firstName: "Finn" });
  const zoe = await seedUser(t, "user_zoe", { firstName: "Zoe" });
  await seedTeamMember(t, cara, alpha, "captain");
  await seedTeamMember(t, milo, alpha, "member");
  await seedTeamMember(t, ivy, alpha, "member");
  await seedTeamMember(t, rae, alpha, "member", { leftAt: 1500 });
  await seedTeamMember(t, rae, alpha, "member");
  await seedTeamMember(t, finn, alpha, "member", { leftAt: 1500 });
  await seedTeamMember(t, zoe, alpha, "member", { leftAt: 1500 });

  const entry = await seedEntry(t, alpha, [cara, milo, finn]);
  const claim = await seedClaim(t, alpha, createdBy);
  await t.run(async (ctx) => {
    await awardEntry(ctx, { ...entry, points: 90, basis: BASIS, createdBy });
    await awardMissionClaim(ctx, { claim, points: 50, createdBy });
  });
  await adjust(t, alpha, 15, { createdBy });
  await adjust(t, alpha, 12, { userId: rae, createdBy });
  await adjust(t, alpha, 8, { userId: rae, createdBy });
  const zoeRow = await adjust(t, alpha, 5, { userId: zoe, createdBy });
  await t.run((ctx) =>
    reverseSource(
      ctx,
      { kind: "adjustment", ledgerId: zoeRow._id },
      { reason: "Wrong Team.", createdBy },
    ),
  );
  await adjust(t, bravo, 3, { createdBy });

  return { ...world, cara, milo, ivy, rae, finn, zoe };
}

describe("standings.forTeam", () => {
  test("breaks the Team's total into Team awards, members and former members", async () => {
    const t = testConvex(modules);
    const { alpha, cara, milo, ivy, rae, finn } = await seedTeamHistory(t);

    const result = await t.query(api.standings.forTeam, { teamId: alpha });

    expect(result).toEqual({
      total: 175,
      teamAwards: 65,
      members: [
        { userId: cara, user: { displayName: "Cara" }, role: "captain", total: 30 },
        { userId: milo, user: { displayName: "Milo" }, role: "member", total: 30 },
        { userId: rae, user: { displayName: "Rae" }, role: "member", total: 20 },
        { userId: ivy, user: { displayName: "Ivy" }, role: "member", total: 0 },
      ],
      formerMembers: [{ userId: finn, user: { displayName: "Finn" }, total: 30 }],
      rank: 1,
    });

    const rows = (await ledgerRows(t)).filter((row) => row.teamId === alpha);
    const people = [...result.members, ...result.formerMembers];
    expect(result.total).toBe(handSum(rows, () => true));
    expect(result.teamAwards).toBe(handSum(rows, (row) => row.userId === undefined));
    expect(result.teamAwards + people.reduce((sum, person) => sum + person.total, 0)).toBe(
      result.total,
    );
  });

  test("orders equal totals by display name ignoring case, not by id", async () => {
    const t = testConvex(modules);
    const { alpha, managerId: createdBy } = await seedCompetitionWithTeams(t);
    // The smaller id is Zed's, so id order puts him first, and so would a
    // case-sensitive compare; name order ignoring case puts amy first.
    const [zed, amy] = await seedNamedByIdOrder(t, "user_member", ["Zed", "amy"]);
    const [yan, bo, kit] = await seedNamedByIdOrder(t, "user_former", ["Yan", "bo", "Kit"]);
    const captain = await seedUser(t, "user_captain", { firstName: "Cap" });
    await seedTeamMember(t, captain, alpha, "captain");
    for (const userId of [zed!, amy!]) await seedTeamMember(t, userId, alpha, "member");
    for (const userId of [yan!, bo!, kit!]) {
      await seedTeamMember(t, userId, alpha, "member", { leftAt: 1500 });
    }
    for (const [userId, amount] of [
      [captain, 20],
      [zed!, 10],
      [amy!, 10],
      [yan!, 4],
      [bo!, 4],
      [kit!, 9],
    ] as const) {
      await adjust(t, alpha, amount, { userId, createdBy });
    }

    const { members, formerMembers } = await t.query(api.standings.forTeam, { teamId: alpha });

    expect(members.map((person) => person.userId)).toEqual([captain, amy, zed]);
    expect(formerMembers.map((person) => person.userId)).toEqual([kit, bo, yan]);
  });

  test("keeps a Deleted User's total, after the named at an equal total", async () => {
    const t = testConvex(modules);
    const { alpha, managerId: createdBy } = await seedCompetitionWithTeams(t);
    const gone = await seedUser(t, "user_gone", { deletedAt: 1200 });
    const left = await seedUser(t, "user_left", { deletedAt: 1200 });
    const nia = await seedUser(t, "user_nia", { firstName: "Nia" });
    await seedTeamMember(t, gone, alpha, "member");
    await seedTeamMember(t, nia, alpha, "captain");
    await seedTeamMember(t, left, alpha, "member", { leftAt: 1100 });
    for (const userId of [gone, nia, left]) await adjust(t, alpha, 10, { userId, createdBy });

    const { members, formerMembers } = await t.query(api.standings.forTeam, { teamId: alpha });

    expect(members).toEqual([
      { userId: nia, user: { displayName: "Nia" }, role: "captain", total: 10 },
      { userId: gone, user: { deleted: true }, role: "member", total: 10 },
    ]);
    expect(formerMembers).toEqual([{ userId: left, user: { deleted: true }, total: 10 }]);
  });

  test("refuses a soft-deleted Team to a signed-out caller and to a Player", async () => {
    const t = testConvex(modules);
    const { alpha, bravo, managerId } = await seedTeamHistory(t);
    const player = await seedUser(t, "user_player");
    await seedTeamMember(t, player, bravo, "captain");
    await softDelete(t, alpha, managerId);

    expect(await refusalCode(t.query(api.standings.forTeam, { teamId: alpha }))).toBe("notFound");
    expect(
      await refusalCode(as(t, "user_player").query(api.standings.forTeam, { teamId: alpha })),
    ).toBe("notFound");
  });

  test("shows a soft-deleted Team to its manager and an Admin, unranked", async () => {
    const t = testConvex(modules);
    const { alpha, managerId, cara, milo, rae, finn } = await seedTeamHistory(t);
    await seedSystemRole(t, await seedUser(t, "user_admin"), "admin");
    await softDelete(t, alpha, managerId);

    for (const caller of ["user_manager", "user_admin"]) {
      const result = await as(t, caller).query(api.standings.forTeam, { teamId: alpha });

      expect(result).not.toHaveProperty("rank");
      expect(result).toMatchObject({ total: 175, teamAwards: 65, members: [] });
      // Every stint ended with the Team; Ivy and Zoe have nothing to show.
      expect(result.formerMembers.map((person) => person.userId)).toEqual([cara, finn, milo, rae]);
    }
  });

  test("gives a live Team the rank its Standings row has", async () => {
    const t = testConvex(modules);
    const { competitionId, bravo, charlie } = await seedMixedStandings(t);
    const { rows } = await t.query(api.standings.forCompetition, { competitionId });

    for (const teamId of [bravo, charlie]) {
      const { rank } = await t.query(api.standings.forTeam, { teamId });
      expect(rank).toBe(rows.find((row) => row.teamId === teamId)!.rank);
    }
  });

  test("refuses a missing Team and a draft's Team to a caller who may not see it", async () => {
    const t = testConvex(modules);
    const managerId = await seedUser(t, "user_manager");
    const competitionId = await seedCompetition(t, managerId, "draft");
    const teamId = await seedTeam(t, competitionId, managerId, "Alpha");
    const gone = await seedTeam(t, competitionId, managerId, "Gone");
    await t.run((ctx) => ctx.db.delete(gone));

    expect(await refusalCode(t.query(api.standings.forTeam, { teamId }))).toBe("notFound");
    expect(await refusalCode(t.query(api.standings.forTeam, { teamId: gone }))).toBe("notFound");
  });

  test("reads new ledger rows on the next query", async () => {
    const t = testConvex(modules);
    const { alpha, managerId: createdBy, milo } = await seedTeamHistory(t);
    const before = await t.query(api.standings.forTeam, { teamId: alpha });

    await adjust(t, alpha, 11, { createdBy });
    const teamWide = await t.query(api.standings.forTeam, { teamId: alpha });
    await adjust(t, alpha, 4, { userId: milo, createdBy });
    const targeted = await t.query(api.standings.forTeam, { teamId: alpha });

    const miloTotal = (result: typeof before) =>
      result.members.find((person) => person.userId === milo)!.total;
    expect([before.total, before.teamAwards, miloTotal(before)]).toEqual([175, 65, 30]);
    expect([teamWide.total, teamWide.teamAwards, miloTotal(teamWide)]).toEqual([186, 76, 30]);
    expect([targeted.total, targeted.teamAwards, miloTotal(targeted)]).toEqual([190, 76, 34]);
  });
});

// A Competition on Tokyo time (UTC+9, no daylight saving) from 10:00 on 1 March
// to 23:00 on 10 March 2026, with its manager and the Teams Alpha and Bravo.
async function seedTokyo(t: TestBackend, status: Doc<"competitions">["status"]) {
  const managerId = await seedUser(t, "user_manager");
  const competitionId = await seedCompetition(t, managerId, status, {
    startsAt: Date.UTC(2026, 2, 1, 1),
    endsAt: Date.UTC(2026, 2, 10, 14),
    config: { ...PRESETS["2026"].config, timezone: "Asia/Tokyo" },
  });
  const alpha = await seedTeam(t, competitionId, managerId, "Alpha");
  const bravo = await seedTeam(t, competitionId, managerId, "Bravo");
  return { managerId, competitionId, alpha, bravo };
}

describe("standings.history", () => {
  test("refuses a missing Competition and a draft to a caller who may not see it", async () => {
    const t = testConvex(modules);
    const managerId = await seedUser(t, "user_manager");
    const competitionId = await seedCompetition(t, managerId, "draft");
    const gone = await seedCompetition(t, managerId, "active");
    await t.run((ctx) => ctx.db.delete(gone));
    await seedUser(t, "user_player");

    expect(
      await refusalCode(t.query(api.standings.history, { competitionId, today: "2026-03-01" })),
    ).toBe("notFound");
    expect(
      await refusalCode(
        as(t, "user_player").query(api.standings.history, { competitionId, today: "2026-03-01" }),
      ),
    ).toBe("notFound");
    expect(
      await refusalCode(
        t.query(api.standings.history, { competitionId: gone, today: "2026-03-01" }),
      ),
    ).toBe("notFound");
  });

  test("buckets rows by calendar day in the Competition's timezone, up to today", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId: createdBy, alpha, bravo } = await seedTokyo(t, "active");

    // 23:59 and 00:01 Tokyo time either side of 3 March: both 2 March in UTC.
    vi.setSystemTime(Date.UTC(2026, 2, 2, 14, 59));
    await adjust(t, alpha, 10, { createdBy });
    vi.setSystemTime(Date.UTC(2026, 2, 2, 15, 1));
    await adjust(t, alpha, 20, { createdBy });

    expect(await t.query(api.standings.history, { competitionId, today: "2026-03-04" })).toEqual({
      days: ["2026-03-01", "2026-03-02", "2026-03-03", "2026-03-04"],
      series: [
        { teamId: alpha, name: "Alpha", totals: [0, 10, 30, 30] },
        { teamId: bravo, name: "Bravo", totals: [0, 0, 0, 0] },
      ],
      ledgerEmpty: false,
    });
  });

  test("moves the last day on with the caller's today, with no Ledger write in between", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId: createdBy, alpha } = await seedTokyo(t, "active");
    vi.setSystemTime(Date.UTC(2026, 2, 1, 3));
    await adjust(t, alpha, 10, { createdBy });

    const before = await t.query(api.standings.history, { competitionId, today: "2026-03-02" });
    const after = await t.query(api.standings.history, { competitionId, today: "2026-03-03" });

    expect(before.days).toEqual(["2026-03-01", "2026-03-02"]);
    expect(after.days).toEqual(["2026-03-01", "2026-03-02", "2026-03-03"]);
    expect(after.series[0]!.totals).toEqual([10, 10, 10]);
  });

  test("ends the days at endsAt once the Competition has ended", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedTokyo(t, "ended");

    const { days } = await t.query(api.standings.history, { competitionId, today: "2026-04-01" });

    expect(days[0]).toBe("2026-03-01");
    expect(days.at(-1)).toBe("2026-03-10");
    expect(days).toHaveLength(10);
  });

  test("shows the first day alone before the Competition starts", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedTokyo(t, "active");

    const { days, series } = await t.query(api.standings.history, {
      competitionId,
      today: "2026-02-20",
    });

    expect(days).toEqual(["2026-03-01"]);
    expect(series.map((team) => team.totals)).toEqual([[0], [0]]);
  });

  test("places an Entry on the day it occurred, not the day it was awarded", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId: createdBy, alpha } = await seedTokyo(t, "active");
    const roster = [await seedUser(t, "user_a1"), await seedUser(t, "user_a2")];
    // Occurred at 08:00 on 2 March in Tokyo, awarded on 4 March.
    const entry = await seedEntry(t, alpha, roster, Date.UTC(2026, 2, 1, 23));
    vi.setSystemTime(Date.UTC(2026, 2, 4, 3));
    await t.run((ctx) => awardEntry(ctx, { ...entry, points: 40, basis: BASIS, createdBy }));

    const { series } = await t.query(api.standings.history, { competitionId, today: "2026-03-04" });

    expect(series[0]).toEqual({ teamId: alpha, name: "Alpha", totals: [0, 40, 40, 40] });
  });

  test("lowers the totals from the reversed row's day, not the Reversal's", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId: createdBy, alpha, bravo } = await seedTokyo(t, "active");
    const roster = [await seedUser(t, "user_b1")];
    const entry = await seedEntry(t, bravo, roster, Date.UTC(2026, 2, 1, 5));
    vi.setSystemTime(Date.UTC(2026, 2, 1, 6));
    await t.run((ctx) => awardEntry(ctx, { ...entry, points: 60, basis: BASIS, createdBy }));
    await adjust(t, alpha, 10, { createdBy });
    vi.setSystemTime(Date.UTC(2026, 2, 3, 6));
    await t.run((ctx) =>
      reverseSource(
        ctx,
        { kind: "entry", entryId: entry.entry._id },
        { reason: "Rejected on appeal.", createdBy },
      ),
    );

    const { series } = await t.query(api.standings.history, { competitionId, today: "2026-03-03" });

    expect(series).toEqual([
      { teamId: alpha, name: "Alpha", totals: [10, 10, 10] },
      { teamId: bravo, name: "Bravo", totals: [0, 0, 0] },
    ]);
  });

  test("counts Mission awards and positive and negative Adjustments on their day", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId: createdBy, alpha, bravo } = await seedTokyo(t, "active");
    const claim = await seedClaim(t, alpha, createdBy);
    vi.setSystemTime(Date.UTC(2026, 2, 1, 3));
    await t.run((ctx) => awardMissionClaim(ctx, { claim, points: 50, createdBy }));
    vi.setSystemTime(Date.UTC(2026, 2, 2, 3));
    await adjust(t, alpha, -15, { createdBy });
    await adjust(t, bravo, 25, { createdBy });
    vi.setSystemTime(Date.UTC(2026, 2, 3, 3));
    await adjust(t, bravo, -5, { createdBy });

    const { series } = await t.query(api.standings.history, { competitionId, today: "2026-03-03" });

    expect(series).toEqual([
      { teamId: alpha, name: "Alpha", totals: [50, 35, 35] },
      { teamId: bravo, name: "Bravo", totals: [0, 25, 20] },
    ]);
  });

  test("ends every live Team's series on its Standings total, former members included", async () => {
    const t = testConvex(modules);
    const { competitionId, alpha, bravo } = await seedTeamHistory(t);

    const history = await t.query(api.standings.history, { competitionId, today: "2023-11-18" });
    const { rows } = await t.query(api.standings.forCompetition, { competitionId });

    expect(history.series.map(({ teamId, totals }) => [teamId, totals.at(-1)])).toEqual(
      rows.map(({ teamId, total }) => [teamId, total]),
    );
    // Finn left with 30 and Zoe with hers reversed: Alpha still totals 175.
    expect(history.series.find((team) => team.teamId === alpha)!.totals.at(-1)).toBe(175);
    expect(history.series.find((team) => team.teamId === bravo)!.totals.at(-1)).toBe(3);
  });

  test("leaves a soft-deleted Team out", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, alpha, bravo, charlie } = await seedMixedStandings(t);
    await softDelete(t, alpha, managerId);

    const { series } = await t.query(api.standings.history, { competitionId, today: "2026-03-01" });

    expect(series.map((team) => team.teamId)).toEqual([bravo, charlie]);
  });

  test("reports an empty Ledger, and one whose rows net to zero as not empty", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId: createdBy, alpha } = await seedTokyo(t, "active");
    const today = "2026-03-02";

    const before = await t.query(api.standings.history, { competitionId, today });
    vi.setSystemTime(Date.UTC(2026, 2, 1, 3));
    await adjust(t, alpha, 10, { createdBy });
    await adjust(t, alpha, -10, { createdBy });
    const after = await t.query(api.standings.history, { competitionId, today });

    expect(before.ledgerEmpty).toBe(true);
    expect(after.ledgerEmpty).toBe(false);
    expect(after.series.map((team) => team.totals)).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });
});
