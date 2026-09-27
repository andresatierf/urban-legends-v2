import type { TestConvex } from "convex-test";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { api, internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { pushNotifications } from "./notifications";
import { PRESETS } from "./presets";
import type schema from "./schema";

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

// A roster change notifies, and every push send schedules the component's
// coordinator 250 ms out; a queued push would reach Expo over `fetch`. Timers are
// faked and never advanced, so neither runs.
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

async function refusalCode(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ConvexError);
    return (error as ConvexError<{ code: string }>).data.code;
  }
  throw new Error("expected a refusal");
}

// Seed helpers stay in this file: a non-test module under convex/ would be
// bundled by Convex.
function seedUser(
  t: T,
  clerkUserId: string,
  extra: Partial<Pick<Doc<"users">, "deletedAt" | "firstName" | "imageUrl">> = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000, ...extra }),
  );
}

function seedCompetition(t: T, createdBy: Id<"users">, status: Doc<"competitions">["status"]) {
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
    }),
  );
}

function seedTeam(
  t: T,
  competitionId: Id<"competitions">,
  createdBy: Id<"users">,
  name: string,
  extra: { deletedAt?: number; joinPolicy?: Doc<"teams">["joinPolicy"] } = {},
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

async function seedTeamMember(
  t: T,
  userId: Id<"users">,
  teamId: Id<"teams">,
  role: Doc<"teamMembers">["role"],
  extra: { leftAt?: number; joinedAt?: number } = {},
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

async function seedSystemRole(t: T, userId: Id<"users">, role: Doc<"systemRoles">["role"]) {
  await t.run((ctx) =>
    ctx.db.insert("systemRoles", { userId, role, createdBy: userId, updatedAt: 1000 }),
  );
}

async function seedCompetitionRole(
  t: T,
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

function seedJoinRequest(
  t: T,
  teamId: Id<"teams">,
  userId: Id<"users">,
  fields: Pick<Doc<"joinRequests">, "initiator" | "status"> &
    Partial<Pick<Doc<"joinRequests">, "message" | "expiresAt">>,
) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    return ctx.db.insert("joinRequests", {
      teamId,
      userId,
      competitionId: team!.competitionId,
      expiresAt: 5000,
      createdBy: userId,
      updatedAt: 1000,
      ...fields,
    });
  });
}

// An adjustment row attributed to the Team, which no roster change may touch.
function seedLedgerRow(t: T, teamId: Id<"teams">, createdBy: Id<"users">) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    return ctx.db.insert("ledger", {
      competitionId: team!.competitionId,
      teamId,
      amount: 5,
      source: { kind: "adjustment", reason: "Bonus" },
      basis: {},
      occurredAt: 1500,
      createdBy,
    });
  });
}

function recordToken(t: T, userId: Id<"users">) {
  return t.run((ctx) =>
    pushNotifications.recordToken(ctx, { userId, pushToken: `ExponentPushToken[${userId}]` }),
  );
}

function pushesFor(t: T, userId: Id<"users">) {
  return t.run((ctx) => pushNotifications.getNotificationsForUser(ctx, { userId }));
}

function as(t: T, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

// A registration Competition with its manager, and a signed-in User who holds
// nothing in it.
async function seed(t: T) {
  const managerId = await seedUser(t, "user_manager");
  const competitionId = await seedCompetition(t, managerId, "registration");
  await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
  const userId = await seedUser(t, "user_player");
  return { managerId, competitionId, userId };
}

function teamRows(t: T) {
  return t.run((ctx) => ctx.db.query("teams").collect());
}

function notificationRows(t: T) {
  return t.run((ctx) => ctx.db.query("notifications").collect());
}

function stintsOf(t: T, teamId: Id<"teams">) {
  return t.run((ctx) =>
    ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect(),
  );
}

// Every row a roster change could write, for asserting a refusal wrote none.
function snapshot(t: T) {
  return t.run(async (ctx) => ({
    teams: await ctx.db.query("teams").collect(),
    teamMembers: await ctx.db.query("teamMembers").collect(),
    joinRequests: await ctx.db.query("joinRequests").collect(),
    notifications: await ctx.db.query("notifications").collect(),
    ledger: await ctx.db.query("ledger").collect(),
  }));
}

// A Competition in `status` with its manager, and the Team Foxes with
// "user_captain" as Captain and "user_member" as a member.
async function seedRoster(t: T, status: Doc<"competitions">["status"] = "registration") {
  const managerId = await seedUser(t, "user_manager");
  const competitionId = await seedCompetition(t, managerId, status);
  await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
  const teamId = await seedTeam(t, competitionId, managerId, "Foxes");
  const captainId = await seedUser(t, "user_captain");
  const captainStint = await seedTeamMember(t, captainId, teamId, "captain");
  const memberId = await seedUser(t, "user_member");
  const memberStint = await seedTeamMember(t, memberId, teamId, "member");
  return { managerId, competitionId, teamId, captainId, captainStint, memberId, memberStint };
}

describe("teams.create", () => {
  const create = (
    t: T,
    clerkUserId: string,
    args: { competitionId: Id<"competitions">; name: string },
  ) => as(t, clerkUserId).mutation(api.teams.create, { joinPolicy: "open", ...args });

  test("inserts the Team and makes the caller its Captain", async () => {
    const t = testConvex(modules);
    const { competitionId, userId } = await seed(t);

    const teamId = await as(t, "user_player").mutation(api.teams.create, {
      competitionId,
      name: "Foxes",
      joinPolicy: "closed",
    });

    const team = await t.run((ctx) => ctx.db.get("teams", teamId));
    expect(team).toMatchObject({
      competitionId,
      name: "Foxes",
      joinPolicy: "closed",
      createdBy: userId,
    });
    expect(team?.deletedAt).toBeUndefined();
    const members = await t.run((ctx) => ctx.db.query("teamMembers").collect());
    expect(members).toHaveLength(1);
    expect(members[0]).toMatchObject({ teamId, userId, competitionId, role: "captain" });
    expect(members[0]).not.toHaveProperty("leftAt");
  });

  test.each(["draft", "active", "ended"] as const)(
    "refuses registrationClosed in %s and inserts no Team",
    async (status) => {
      const t = testConvex(modules);
      const managerId = await seedUser(t, "user_manager");
      const competitionId = await seedCompetition(t, managerId, status);
      await seedCompetitionRole(t, managerId, competitionId, "competition_manager");

      expect(await refusalCode(create(t, "user_manager", { competitionId, name: "Foxes" }))).toBe(
        "registrationClosed",
      );
      expect(await teamRows(t)).toHaveLength(0);
    },
  );

  test("a draft is notFound to a caller who may not see it", async () => {
    const t = testConvex(modules);
    const managerId = await seedUser(t, "user_manager");
    const competitionId = await seedCompetition(t, managerId, "draft");
    await seedUser(t, "user_player");

    expect(await refusalCode(create(t, "user_player", { competitionId, name: "Foxes" }))).toBe(
      "notFound",
    );
  });

  test("refuses alreadyOnTeam while the caller has a live stint in the Competition", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, userId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    await seedTeamMember(t, userId, wolves, "member");

    expect(await refusalCode(create(t, "user_player", { competitionId, name: "Foxes" }))).toBe(
      "alreadyOnTeam",
    );
    expect(await teamRows(t)).toHaveLength(1);
  });

  test("a caller whose stint has ended may create", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, userId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    await seedTeamMember(t, userId, wolves, "member", { leftAt: 2000 });

    const teamId = await create(t, "user_player", { competitionId, name: "Foxes" });
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.name).toBe("Foxes");
  });

  test.each(["", "   ", "x".repeat(41)])("refuses invalidName for %j", async (name) => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);

    expect(await refusalCode(create(t, "user_player", { competitionId, name }))).toBe(
      "invalidName",
    );
    expect(await teamRows(t)).toHaveLength(0);
  });

  test("accepts exactly 40 characters and stores the name trimmed", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    await seedUser(t, "user_other");

    const long = await create(t, "user_player", { competitionId, name: "x".repeat(40) });
    const trimmed = await create(t, "user_other", { competitionId, name: "  Foxes  " });

    expect((await t.run((ctx) => ctx.db.get("teams", long)))?.name).toBe("x".repeat(40));
    expect((await t.run((ctx) => ctx.db.get("teams", trimmed)))?.name).toBe("Foxes");
  });

  test.each(["foxes", " FOXES "])(
    "refuses nameTaken for %j while a live Team is Foxes",
    async (name) => {
      const t = testConvex(modules);
      const { competitionId, managerId } = await seed(t);
      await seedTeam(t, competitionId, managerId, "Foxes");

      expect(await refusalCode(create(t, "user_player", { competitionId, name }))).toBe(
        "nameTaken",
      );
    },
  );

  test("a soft-deleted Team's name is free", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    await seedTeam(t, competitionId, managerId, "Foxes", { deletedAt: 2000 });

    const teamId = await create(t, "user_player", { competitionId, name: "Foxes" });
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.name).toBe("Foxes");
  });

  test("a name held in another Competition is free", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    const other = await seedCompetition(t, managerId, "registration");
    await seedTeam(t, other, managerId, "Foxes");

    const teamId = await create(t, "user_player", { competitionId, name: "Foxes" });
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.competitionId).toBe(
      competitionId,
    );
  });

  test("cancels the creator's pending requests and invites in this Competition only", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, userId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    const bears = await seedTeam(t, competitionId, managerId, "Bears");
    const other = await seedCompetition(t, managerId, "registration");
    const elsewhere = await seedTeam(t, other, managerId, "Elsewhere");
    const otherUserId = await seedUser(t, "user_other");

    const request = await seedJoinRequest(t, wolves, userId, {
      initiator: "user",
      status: "pending",
    });
    const invite = await seedJoinRequest(t, bears, userId, {
      initiator: "team",
      status: "pending",
    });
    const otherCompetition = await seedJoinRequest(t, elsewhere, userId, {
      initiator: "user",
      status: "pending",
    });
    const otherUser = await seedJoinRequest(t, wolves, otherUserId, {
      initiator: "user",
      status: "pending",
    });

    await create(t, "user_player", { competitionId, name: "Foxes" });

    for (const id of [request, invite]) {
      const row = await t.run((ctx) => ctx.db.get("joinRequests", id));
      expect(row).toMatchObject({ status: "cancelled", resolutionReason: "acceptedElsewhere" });
      expect(row).not.toHaveProperty("respondedAt");
      expect(row).not.toHaveProperty("respondedBy");
    }
    for (const id of [otherCompetition, otherUser]) {
      const row = await t.run((ctx) => ctx.db.get("joinRequests", id));
      expect(row?.status).toBe("pending");
      expect(row).not.toHaveProperty("resolutionReason");
    }
  });

  test("writes no notification", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, userId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    await seedJoinRequest(t, wolves, userId, { initiator: "team", status: "pending" });

    await create(t, "user_player", { competitionId, name: "Foxes" });

    expect(await t.run((ctx) => ctx.db.query("notifications").collect())).toHaveLength(0);
  });

  test("signed out is unauthenticated; a deleted User is userDeleted", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    await seedUser(t, "user_deleted", { deletedAt: 2000 });

    expect(
      await refusalCode(
        t.mutation(api.teams.create, { competitionId, name: "Foxes", joinPolicy: "open" }),
      ),
    ).toBe("unauthenticated");
    expect(await refusalCode(create(t, "user_deleted", { competitionId, name: "Foxes" }))).toBe(
      "userDeleted",
    );
    expect(await teamRows(t)).toHaveLength(0);
  });
});

describe("teams.listForViewer", () => {
  test("signed out lists every live Team by name, ignoring case, with no relation", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    const beta = await seedTeam(t, competitionId, managerId, "beta", { joinPolicy: "closed" });
    const alpha = await seedTeam(t, competitionId, managerId, "Alpha");
    await seedTeam(t, competitionId, managerId, "charlie");
    await seedTeam(t, competitionId, managerId, "Aardvarks", { deletedAt: 2000 });

    const captainId = await seedUser(t, "user_captain", {
      firstName: "Ana",
      imageUrl: "https://img/ana.png",
    });
    await seedTeamMember(t, captainId, alpha, "captain");
    const memberId = await seedUser(t, "user_member");
    await seedTeamMember(t, memberId, alpha, "member");
    const leftId = await seedUser(t, "user_left");
    await seedTeamMember(t, leftId, alpha, "member", { leftAt: 2000 });
    const deletedId = await seedUser(t, "user_gone", { deletedAt: 2000 });
    await seedTeamMember(t, deletedId, beta, "captain");

    const { teams, ...rest } = await t.query(api.teams.listForViewer, { competitionId });

    expect(rest).toEqual({});
    expect(teams.map((team) => team.name)).toEqual(["Alpha", "beta", "charlie"]);
    for (const team of teams) expect(team).not.toHaveProperty("relation");
    const { max } = PRESETS["2026"].config.teamSize;
    expect(teams[0]).toEqual({
      teamId: alpha,
      name: "Alpha",
      joinPolicy: "open",
      memberCount: 2,
      max,
      captain: { displayName: "Ana", imageUrl: "https://img/ana.png" },
    });
    expect(teams[1]).toEqual({
      teamId: beta,
      name: "beta",
      joinPolicy: "closed",
      memberCount: 1,
      max,
      captain: { deleted: true },
    });
  });

  test("signed in, every row carries the viewer's relation to it", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, userId } = await seed(t);
    const team = (name: string) => seedTeam(t, competitionId, managerId, name);
    const own = await team("Own");
    const requested = await team("Requested");
    const invited = await team("Invited");
    const rejected = await team("Rejected");
    const declined = await team("Declined");
    const cancelled = await team("Cancelled");
    const expired = await team("Expired");
    const reinvited = await team("Reinvited");
    const plain = await team("Plain");
    await seedTeamMember(t, userId, own, "member");
    const requestId = await seedJoinRequest(t, requested, userId, {
      initiator: "user",
      status: "pending",
      expiresAt: 7000,
    });
    const inviteId = await seedJoinRequest(t, invited, userId, {
      initiator: "team",
      status: "pending",
      expiresAt: 8000,
      message: "Join us!",
    });
    await seedJoinRequest(t, rejected, userId, { initiator: "user", status: "rejected" });
    await seedJoinRequest(t, declined, userId, { initiator: "team", status: "rejected" });
    await seedJoinRequest(t, cancelled, userId, { initiator: "user", status: "cancelled" });
    await seedJoinRequest(t, expired, userId, { initiator: "team", status: "expired" });
    // A rejected request, then a pending invite from the same Team: the invite wins.
    await seedJoinRequest(t, reinvited, userId, { initiator: "user", status: "rejected" });
    const reinviteId = await seedJoinRequest(t, reinvited, userId, {
      initiator: "team",
      status: "pending",
      expiresAt: 9000,
    });
    // Another User's rows never reach the viewer.
    const otherId = await seedUser(t, "user_other");
    await seedJoinRequest(t, plain, otherId, { initiator: "user", status: "pending" });

    const { teams } = await as(t, "user_player").query(api.teams.listForViewer, {
      competitionId,
    });
    const relations = Object.fromEntries(teams.map((row) => [row.name, row.relation]));

    expect(relations).toEqual({
      Own: { kind: "member" },
      Requested: { kind: "requested", joinRequestId: requestId, expiresAt: 7000 },
      Invited: { kind: "invited", joinRequestId: inviteId, expiresAt: 8000, message: "Join us!" },
      Rejected: { kind: "rejected" },
      Declined: { kind: "none" },
      Cancelled: { kind: "none" },
      Expired: { kind: "none" },
      Reinvited: { kind: "invited", joinRequestId: reinviteId, expiresAt: 9000 },
      Plain: { kind: "none" },
    });
  });

  test("lists deleted Teams for the manager and an Admin only", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    const live = await seedTeam(t, competitionId, managerId, "Live");
    const zeta = await seedTeam(t, competitionId, managerId, "zeta", {
      deletedAt: 3000,
      joinPolicy: "closed",
    });
    const beta = await seedTeam(t, competitionId, managerId, "Beta", { deletedAt: 2000 });
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    const memberId = await seedUser(t, "user_member");
    await seedTeamMember(t, memberId, live, "member");

    for (const clerkUserId of ["user_manager", "user_admin"]) {
      const result = await as(t, clerkUserId).query(api.teams.listForViewer, { competitionId });
      expect(result.teams.map((team) => team.name)).toEqual(["Live"]);
      expect(result.deleted).toEqual([
        { teamId: beta, name: "Beta", joinPolicy: "open", deletedAt: 2000 },
        { teamId: zeta, name: "zeta", joinPolicy: "closed", deletedAt: 3000 },
      ]);
    }
    for (const viewer of [as(t, "user_player"), as(t, "user_member"), t]) {
      const result = await viewer.query(api.teams.listForViewer, { competitionId });
      expect(result).not.toHaveProperty("deleted");
    }
  });

  test("a draft is notFound signed out and to a Spectator, and listed for its manager", async () => {
    const t = testConvex(modules);
    const managerId = await seedUser(t, "user_manager");
    const competitionId = await seedCompetition(t, managerId, "draft");
    await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
    await seedTeam(t, competitionId, managerId, "Foxes");
    await seedUser(t, "user_spectator");

    expect(await refusalCode(t.query(api.teams.listForViewer, { competitionId }))).toBe(
      "notFound",
    );
    expect(
      await refusalCode(as(t, "user_spectator").query(api.teams.listForViewer, { competitionId })),
    ).toBe("notFound");
    const { teams } = await as(t, "user_manager").query(api.teams.listForViewer, {
      competitionId,
    });
    expect(teams.map((team) => team.name)).toEqual(["Foxes"]);
  });

  test("a nonexistent Competition is notFound", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    await t.run((ctx) => ctx.db.delete("competitions", competitionId));

    expect(await refusalCode(t.query(api.teams.listForViewer, { competitionId }))).toBe(
      "notFound",
    );
  });
});

describe("teams.get", () => {
  test("returns the Team with its live roster, Captain first, signed out", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    const teamId = await seedTeam(t, competitionId, managerId, "Foxes", { joinPolicy: "closed" });
    const early = await seedUser(t, "user_early", { firstName: "Early" });
    await seedTeamMember(t, early, teamId, "member", { joinedAt: 1000 });
    const late = await seedUser(t, "user_late", { firstName: "Late" });
    await seedTeamMember(t, late, teamId, "member", { joinedAt: 3000 });
    const captain = await seedUser(t, "user_captain", { firstName: "Cap" });
    await seedTeamMember(t, captain, teamId, "captain", { joinedAt: 2000 });
    const left = await seedUser(t, "user_left");
    await seedTeamMember(t, left, teamId, "member", { joinedAt: 500, leftAt: 2500 });

    const team = await t.query(api.teams.get, { teamId });

    expect(team).toEqual({
      teamId,
      competitionId,
      name: "Foxes",
      joinPolicy: "closed",
      memberCount: 3,
      teamSize: PRESETS["2026"].config.teamSize,
      roster: [
        { userId: captain, user: { displayName: "Cap" }, role: "captain", joinedAt: 2000 },
        { userId: early, user: { displayName: "Early" }, role: "member", joinedAt: 1000 },
        { userId: late, user: { displayName: "Late" }, role: "member", joinedAt: 3000 },
      ],
    });
  });

  test("a soft-deleted Team is notFound except to the manager and an Admin", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    const teamId = await seedTeam(t, competitionId, managerId, "Foxes", { deletedAt: 4000 });
    const formerId = await seedUser(t, "user_former");
    await seedTeamMember(t, formerId, teamId, "member", { leftAt: 4000 });
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");

    for (const viewer of [t, as(t, "user_player"), as(t, "user_former")]) {
      expect(await refusalCode(viewer.query(api.teams.get, { teamId }))).toBe("notFound");
    }
    for (const clerkUserId of ["user_manager", "user_admin"]) {
      const team = await as(t, clerkUserId).query(api.teams.get, { teamId });
      expect(team).toMatchObject({ teamId, name: "Foxes", memberCount: 0, deletedAt: 4000 });
    }
  });

  test("a live Team has no deletedAt key", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    const teamId = await seedTeam(t, competitionId, managerId, "Foxes");

    expect(await as(t, "user_manager").query(api.teams.get, { teamId })).not.toHaveProperty(
      "deletedAt",
    );
  });

  test("a draft's Team is notFound without viewDraft", async () => {
    const t = testConvex(modules);
    const managerId = await seedUser(t, "user_manager");
    const competitionId = await seedCompetition(t, managerId, "draft");
    await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
    const teamId = await seedTeam(t, competitionId, managerId, "Foxes");
    await seedUser(t, "user_spectator");

    expect(await refusalCode(t.query(api.teams.get, { teamId }))).toBe("notFound");
    expect(await refusalCode(as(t, "user_spectator").query(api.teams.get, { teamId }))).toBe(
      "notFound",
    );
    expect((await as(t, "user_manager").query(api.teams.get, { teamId })).name).toBe("Foxes");
  });

  test("a nonexistent Team is notFound", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    const teamId = await seedTeam(t, competitionId, managerId, "Foxes");
    await t.run((ctx) => ctx.db.delete("teams", teamId));

    expect(await refusalCode(t.query(api.teams.get, { teamId }))).toBe("notFound");
  });
});

describe("teams.update", () => {
  const update = (
    t: T,
    clerkUserId: string,
    args: { teamId: Id<"teams">; name: string; joinPolicy?: Doc<"teams">["joinPolicy"] },
  ) => as(t, clerkUserId).mutation(api.teams.update, { joinPolicy: "open", ...args });

  test("the Captain replaces the name, trimmed, and the joinPolicy, silently", async () => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t);

    expect(
      await update(t, "user_captain", { teamId, name: "  Red Foxes ", joinPolicy: "closed" }),
    ).toBeNull();

    const team = await t.run((ctx) => ctx.db.get("teams", teamId));
    expect(team).toMatchObject({ name: "Red Foxes", joinPolicy: "closed" });
    expect(team!.updatedAt).toBeGreaterThan(1000);
    expect(await notificationRows(t)).toHaveLength(0);
  });

  test("refuses forbidden for a member, another Team's Captain and the manager", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId } = await seedRoster(t);
    const bears = await seedTeam(t, competitionId, managerId, "Bears");
    const otherCaptain = await seedUser(t, "user_bears_captain");
    await seedTeamMember(t, otherCaptain, bears, "captain");
    const before = await snapshot(t);

    for (const clerkUserId of ["user_member", "user_bears_captain", "user_manager"]) {
      expect(await refusalCode(update(t, clerkUserId, { teamId, name: "Wolves" }))).toBe(
        "forbidden",
      );
    }
    expect(await snapshot(t)).toEqual(before);
  });

  test.each(["", "x".repeat(41)])("refuses invalidName for %j", async (name) => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t);

    expect(await refusalCode(update(t, "user_captain", { teamId, name }))).toBe("invalidName");
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.name).toBe("Foxes");
  });

  test.each(["bears", " BEARS "])(
    "refuses nameTaken for %j while another live Team is Bears",
    async (name) => {
      const t = testConvex(modules);
      const { competitionId, managerId, teamId } = await seedRoster(t);
      await seedTeam(t, competitionId, managerId, "Bears");

      expect(await refusalCode(update(t, "user_captain", { teamId, name }))).toBe("nameTaken");
    },
  );

  test("the Team may keep its own name with only a case change", async () => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t);

    await update(t, "user_captain", { teamId, name: "FOXES" });
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.name).toBe("FOXES");
  });

  test("a soft-deleted Team's name is free", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId } = await seedRoster(t);
    await seedTeam(t, competitionId, managerId, "Bears", { deletedAt: 2000 });

    await update(t, "user_captain", { teamId, name: "Bears" });
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.name).toBe("Bears");
  });

  test("a soft-deleted Team is notFound, even to an Admin", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seedRoster(t);
    const teamId = await seedTeam(t, competitionId, managerId, "Gone", { deletedAt: 2000 });
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");

    expect(await refusalCode(update(t, "user_admin", { teamId, name: "Back" }))).toBe(
      "notFound",
    );
  });

  test.each(["registration", "active"] as const)("succeeds in %s", async (status) => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t, status);

    await update(t, "user_captain", { teamId, name: "Wolves" });
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.name).toBe("Wolves");
  });

  test("refuses competitionEnded once the Competition has ended", async () => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t, "ended");
    const before = await snapshot(t);

    expect(await refusalCode(update(t, "user_captain", { teamId, name: "Wolves" }))).toBe(
      "competitionEnded",
    );
    expect(await snapshot(t)).toEqual(before);
  });
});

describe("teams.leave", () => {
  const leave = (t: T, clerkUserId: string, teamId: Id<"teams">) =>
    as(t, clerkUserId).mutation(api.teams.leave, { teamId });

  test("a member ends their own stint and tells the Captain", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, captainId, captainStint, memberId, memberStint } =
      await seedRoster(t);
    const otherId = await seedUser(t, "user_other");
    const otherStint = await seedTeamMember(t, otherId, teamId, "member");
    await recordToken(t, captainId);

    expect(await leave(t, "user_member", teamId)).toBeNull();

    const stints = await stintsOf(t, teamId);
    expect(stints.find((row) => row._id === memberStint)?.leftAt).toEqual(expect.any(Number));
    for (const id of [captainStint, otherStint]) {
      expect(stints.find((row) => row._id === id)).not.toHaveProperty("leftAt");
    }
    const rows = await notificationRows(t);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId: captainId,
      competitionId,
      actorId: memberId,
      event: { kind: "memberLeft", teamId, userId: memberId },
    });
    expect(await pushesFor(t, captainId)).toHaveLength(1);
  });

  test("a Captain with another live member is refused captainMustTransfer", async () => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t);
    const before = await snapshot(t);

    expect(await refusalCode(leave(t, "user_captain", teamId))).toBe("captainMustTransfer");
    expect(await snapshot(t)).toEqual(before);
  });

  test("a solo Captain disbands the Team, silently, leaving its ledger rows", async () => {
    const t = testConvex(modules);
    const { managerId, teamId, captainId, memberId, memberStint } = await seedRoster(t);
    await t.run((ctx) => ctx.db.patch(memberStint, { leftAt: 1500 }));
    const request = await seedJoinRequest(t, teamId, memberId, {
      initiator: "user",
      status: "pending",
    });
    const ledgerId = await seedLedgerRow(t, teamId, managerId);
    const ledgerBefore = await t.run((ctx) => ctx.db.get("ledger", ledgerId));

    await leave(t, "user_captain", teamId);

    const team = await t.run((ctx) => ctx.db.get("teams", teamId));
    expect(team).toMatchObject({ deletedBy: captainId, deletedAt: expect.any(Number) });
    const captainStint = (await stintsOf(t, teamId)).find((row) => row.userId === captainId);
    expect(captainStint?.leftAt).toBe(team!.deletedAt);
    const row = await t.run((ctx) => ctx.db.get("joinRequests", request));
    expect(row).toMatchObject({ status: "cancelled", resolutionReason: "teamDeleted" });
    expect(row).not.toHaveProperty("respondedBy");
    expect(await notificationRows(t)).toHaveLength(0);
    expect(await t.run((ctx) => ctx.db.get("ledger", ledgerId))).toEqual(ledgerBefore);
  });

  test("refuses notFound to a caller with no live stint on the Team", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId } = await seedRoster(t);
    await seedUser(t, "user_never");
    const formerId = await seedUser(t, "user_former");
    await seedTeamMember(t, formerId, teamId, "member", { leftAt: 1500 });
    const bears = await seedTeam(t, competitionId, managerId, "Bears");
    const bearId = await seedUser(t, "user_bear");
    await seedTeamMember(t, bearId, bears, "member");
    const before = await snapshot(t);

    for (const clerkUserId of ["user_never", "user_former", "user_bear"]) {
      expect(await refusalCode(leave(t, clerkUserId, teamId))).toBe("notFound");
    }
    expect(await snapshot(t)).toEqual(before);
  });

  test("a nonexistent or soft-deleted Team is notFound", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId } = await seedRoster(t);
    const gone = await seedTeam(t, competitionId, managerId, "Gone", { deletedAt: 2000 });
    const goneId = await seedUser(t, "user_gone_member");
    await seedTeamMember(t, goneId, gone, "member", { leftAt: 2000 });
    await t.run(async (ctx) => {
      for (const row of await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", teamId))
        .collect()) {
        await ctx.db.delete("teamMembers", row._id);
      }
      await ctx.db.delete("teams", teamId);
    });

    expect(await refusalCode(leave(t, "user_member", teamId))).toBe("notFound");
    expect(await refusalCode(leave(t, "user_gone_member", gone))).toBe("notFound");
  });

  test.each(["registration", "active"] as const)("a member may leave in %s", async (status) => {
    const t = testConvex(modules);
    const { teamId, memberStint } = await seedRoster(t, status);

    await leave(t, "user_member", teamId);
    expect(
      (await t.run((ctx) => ctx.db.get("teamMembers", memberStint)))?.leftAt,
    ).toEqual(expect.any(Number));
  });

  test("refuses competitionEnded once the Competition has ended", async () => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t, "ended");
    const before = await snapshot(t);

    expect(await refusalCode(leave(t, "user_member", teamId))).toBe("competitionEnded");
    expect(await snapshot(t)).toEqual(before);
  });
});

describe("teams.removeMember", () => {
  const removeMember = (t: T, clerkUserId: string, teamId: Id<"teams">, userId: Id<"users">) =>
    as(t, clerkUserId).mutation(api.teams.removeMember, { teamId, userId });

  test("the Captain ends the member's stint and tells them", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, captainId, captainStint, memberId, memberStint } =
      await seedRoster(t);
    await recordToken(t, memberId);

    expect(await removeMember(t, "user_captain", teamId, memberId)).toBeNull();

    expect(
      (await t.run((ctx) => ctx.db.get("teamMembers", memberStint)))?.leftAt,
    ).toEqual(expect.any(Number));
    expect(await t.run((ctx) => ctx.db.get("teamMembers", captainStint))).not.toHaveProperty(
      "leftAt",
    );
    const rows = await notificationRows(t);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId: memberId,
      competitionId,
      actorId: captainId,
      event: { kind: "memberRemoved", teamId },
    });
    expect(await pushesFor(t, memberId)).toHaveLength(1);
  });

  test("refuses forbidden to a caller who is not the Captain", async () => {
    const t = testConvex(modules);
    const { teamId, captainId } = await seedRoster(t);
    const otherId = await seedUser(t, "user_other");
    await seedTeamMember(t, otherId, teamId, "member");
    const before = await snapshot(t);

    expect(await refusalCode(removeMember(t, "user_member", teamId, otherId))).toBe("forbidden");
    expect(await refusalCode(removeMember(t, "user_manager", teamId, otherId))).toBe(
      "forbidden",
    );
    expect(await refusalCode(removeMember(t, "user_member", teamId, captainId))).toBe(
      "forbidden",
    );
    expect(await snapshot(t)).toEqual(before);
  });

  test("refuses notFound for a User with no live stint on the Team", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId } = await seedRoster(t);
    const outsider = await seedUser(t, "user_outsider");
    const former = await seedUser(t, "user_former");
    await seedTeamMember(t, former, teamId, "member", { leftAt: 1500 });
    const bears = await seedTeam(t, competitionId, managerId, "Bears");
    const bear = await seedUser(t, "user_bear");
    await seedTeamMember(t, bear, bears, "member");
    const before = await snapshot(t);

    for (const userId of [outsider, former, bear]) {
      expect(await refusalCode(removeMember(t, "user_captain", teamId, userId))).toBe(
        "notFound",
      );
    }
    expect(await snapshot(t)).toEqual(before);
  });

  test("refuses forbidden when the target is the Captain", async () => {
    const t = testConvex(modules);
    const { teamId, captainId } = await seedRoster(t);
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    const before = await snapshot(t);

    for (const clerkUserId of ["user_captain", "user_admin"]) {
      expect(await refusalCode(removeMember(t, clerkUserId, teamId, captainId))).toBe(
        "forbidden",
      );
    }
    expect(await snapshot(t)).toEqual(before);
  });

  test.each(["registration", "active"] as const)("succeeds in %s", async (status) => {
    const t = testConvex(modules);
    const { teamId, memberId, memberStint } = await seedRoster(t, status);

    await removeMember(t, "user_captain", teamId, memberId);
    expect(
      (await t.run((ctx) => ctx.db.get("teamMembers", memberStint)))?.leftAt,
    ).toEqual(expect.any(Number));
  });

  test("refuses competitionEnded once the Competition has ended", async () => {
    const t = testConvex(modules);
    const { teamId, memberId } = await seedRoster(t, "ended");
    const before = await snapshot(t);

    expect(await refusalCode(removeMember(t, "user_captain", teamId, memberId))).toBe(
      "competitionEnded",
    );
    expect(await snapshot(t)).toEqual(before);
  });
});

describe("teams.transferCaptaincy", () => {
  const transfer = (t: T, clerkUserId: string, teamId: Id<"teams">, userId: Id<"users">) =>
    as(t, clerkUserId).mutation(api.teams.transferCaptaincy, { teamId, userId });

  async function liveCaptains(t: T, teamId: Id<"teams">) {
    return (await stintsOf(t, teamId)).filter(
      (row) => row.leftAt === undefined && row.role === "captain",
    );
  }

  test.each([
    ["the Captain", "user_captain"],
    ["an Admin with no stint", "user_admin"],
  ])("by %s leaves the target as the one live Captain", async (_, clerkUserId) => {
    const t = testConvex(modules);
    const { competitionId, teamId, captainId, captainStint, memberId } = await seedRoster(t);
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    await recordToken(t, memberId);

    expect(await transfer(t, clerkUserId, teamId, memberId)).toBeNull();

    const captains = await liveCaptains(t, teamId);
    expect(captains).toHaveLength(1);
    expect(captains[0]?.userId).toBe(memberId);
    const former = await t.run((ctx) => ctx.db.get("teamMembers", captainStint));
    expect(former).toMatchObject({ userId: captainId, role: "member" });
    expect(former).not.toHaveProperty("leftAt");
    const rows = await notificationRows(t);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId: memberId,
      competitionId,
      actorId: clerkUserId === "user_admin" ? adminId : captainId,
      event: { kind: "captaincyTransferred", teamId },
    });
    expect(await pushesFor(t, memberId)).toHaveLength(1);
  });

  test("refuses notFound for a target who is not a live member", async () => {
    const t = testConvex(modules);
    const { teamId, captainId } = await seedRoster(t);
    const outsider = await seedUser(t, "user_outsider");
    const former = await seedUser(t, "user_former");
    await seedTeamMember(t, former, teamId, "member", { leftAt: 1500 });
    const before = await snapshot(t);

    for (const userId of [outsider, former, captainId]) {
      expect(await refusalCode(transfer(t, "user_captain", teamId, userId))).toBe("notFound");
    }
    expect(await snapshot(t)).toEqual(before);
  });

  test("refuses forbidden to a member", async () => {
    const t = testConvex(modules);
    const { teamId, memberId } = await seedRoster(t);
    const before = await snapshot(t);

    expect(await refusalCode(transfer(t, "user_member", teamId, memberId))).toBe("forbidden");
    expect(await snapshot(t)).toEqual(before);
  });

  test.each(["registration", "active"] as const)("succeeds in %s", async (status) => {
    const t = testConvex(modules);
    const { teamId, memberId } = await seedRoster(t, status);

    await transfer(t, "user_captain", teamId, memberId);
    expect((await liveCaptains(t, teamId)).map((row) => row.userId)).toEqual([memberId]);
  });

  test("refuses competitionEnded once the Competition has ended", async () => {
    const t = testConvex(modules);
    const { teamId, memberId } = await seedRoster(t, "ended");
    const before = await snapshot(t);

    expect(await refusalCode(transfer(t, "user_captain", teamId, memberId))).toBe(
      "competitionEnded",
    );
    expect(await snapshot(t)).toEqual(before);
  });
});

describe("teams.softDelete", () => {
  const softDelete = (t: T, clerkUserId: string, teamId: Id<"teams">) =>
    as(t, clerkUserId).mutation(api.teams.softDelete, { teamId });

  test("the manager tells each live member, deletes the Team and ends every stint", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId, captainId, memberId } = await seedRoster(t);
    const secondId = await seedUser(t, "user_second");
    await seedTeamMember(t, secondId, teamId, "member");
    const formerId = await seedUser(t, "user_former");
    const formerStint = await seedTeamMember(t, formerId, teamId, "member", { leftAt: 1500 });
    const roster = [captainId, memberId, secondId];
    for (const userId of roster) await recordToken(t, userId);

    const applicantId = await seedUser(t, "user_applicant");
    const inviteeId = await seedUser(t, "user_invitee");
    const request = await seedJoinRequest(t, teamId, applicantId, {
      initiator: "user",
      status: "pending",
    });
    const invite = await seedJoinRequest(t, teamId, inviteeId, {
      initiator: "team",
      status: "pending",
    });
    const rejected = await seedJoinRequest(t, teamId, formerId, {
      initiator: "user",
      status: "rejected",
    });
    const bears = await seedTeam(t, competitionId, managerId, "Bears");
    const elsewhere = await seedJoinRequest(t, bears, applicantId, {
      initiator: "user",
      status: "pending",
    });
    const untouched = await t.run(async (ctx) => ({
      rejected: await ctx.db.get("joinRequests", rejected),
      elsewhere: await ctx.db.get("joinRequests", elsewhere),
      formerStint: await ctx.db.get("teamMembers", formerStint),
    }));

    expect(await softDelete(t, "user_manager", teamId)).toBeNull();

    const rows = await notificationRows(t);
    expect(rows.map((row) => row.userId).sort()).toEqual([...roster].sort());
    for (const row of rows) {
      expect(row).toMatchObject({
        competitionId,
        actorId: managerId,
        event: { kind: "teamDeleted", teamId },
      });
    }
    for (const userId of roster) expect(await pushesFor(t, userId)).toHaveLength(1);

    const team = await t.run((ctx) => ctx.db.get("teams", teamId));
    expect(team).toMatchObject({ deletedBy: managerId, deletedAt: expect.any(Number) });
    for (const row of await stintsOf(t, teamId)) {
      if (row._id !== formerStint) expect(row.leftAt).toBe(team!.deletedAt);
    }
    for (const id of [request, invite]) {
      const row = await t.run((ctx) => ctx.db.get("joinRequests", id));
      expect(row).toMatchObject({ status: "cancelled", resolutionReason: "teamDeleted" });
      expect(row).not.toHaveProperty("respondedAt");
      expect(row).not.toHaveProperty("respondedBy");
    }
    expect(
      await t.run(async (ctx) => ({
        rejected: await ctx.db.get("joinRequests", rejected),
        elsewhere: await ctx.db.get("joinRequests", elsewhere),
        formerStint: await ctx.db.get("teamMembers", formerStint),
      })),
    ).toEqual(untouched);
  });

  test("an Admin on the roster deletes it, and is not told", async () => {
    const t = testConvex(modules);
    const { teamId, captainId, memberId } = await seedRoster(t);
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    await seedTeamMember(t, adminId, teamId, "member");

    await softDelete(t, "user_admin", teamId);

    const rows = await notificationRows(t);
    expect(rows.map((row) => row.userId).sort()).toEqual([captainId, memberId].sort());
    for (const row of rows) expect(row.actorId).toBe(adminId);
    expect(await t.run((ctx) => ctx.db.get("teams", teamId))).toMatchObject({
      deletedBy: adminId,
    });
    for (const row of await stintsOf(t, teamId)) expect(row.leftAt).toEqual(expect.any(Number));
  });

  test("never touches the Team's ledger rows", async () => {
    const t = testConvex(modules);
    const { managerId, teamId } = await seedRoster(t);
    const ledgerId = await seedLedgerRow(t, teamId, managerId);
    const before = await t.run((ctx) => ctx.db.get("ledger", ledgerId));

    await softDelete(t, "user_manager", teamId);

    expect(await t.run((ctx) => ctx.db.get("ledger", ledgerId))).toEqual(before);
  });

  test("refuses forbidden to the Team's Captain and to a reviewer", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seedRoster(t);
    const reviewerId = await seedUser(t, "user_reviewer");
    await seedCompetitionRole(t, reviewerId, competitionId, "reviewer");
    const before = await snapshot(t);

    for (const clerkUserId of ["user_captain", "user_reviewer"]) {
      expect(await refusalCode(softDelete(t, clerkUserId, teamId))).toBe("forbidden");
    }
    expect(await snapshot(t)).toEqual(before);
  });

  test("an already-deleted Team writes nothing and returns null", async () => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t);
    await softDelete(t, "user_manager", teamId);
    const before = await snapshot(t);

    expect(await softDelete(t, "user_manager", teamId)).toBeNull();
    expect(await snapshot(t)).toEqual(before);
  });

  test("a nonexistent Team is notFound", async () => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t);
    await t.run((ctx) => ctx.db.delete("teams", teamId));

    expect(await refusalCode(softDelete(t, "user_manager", teamId))).toBe("notFound");
  });

  test("a former member may create a Team afterwards, as its Captain", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, memberId } = await seedRoster(t);
    await softDelete(t, "user_manager", teamId);

    const newTeamId = await as(t, "user_member").mutation(api.teams.create, {
      competitionId,
      name: "Foxes",
      joinPolicy: "open",
    });

    const stints = await stintsOf(t, newTeamId);
    expect(stints).toHaveLength(1);
    expect(stints[0]).toMatchObject({ userId: memberId, role: "captain" });
  });

  test.each(["registration", "active"] as const)("succeeds in %s", async (status) => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t, status);

    await softDelete(t, "user_manager", teamId);
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.deletedAt).toEqual(
      expect.any(Number),
    );
  });

  test("refuses competitionEnded once the Competition has ended", async () => {
    const t = testConvex(modules);
    const { teamId } = await seedRoster(t, "ended");
    const before = await snapshot(t);

    expect(await refusalCode(softDelete(t, "user_manager", teamId))).toBe("competitionEnded");
    expect(await snapshot(t)).toEqual(before);
  });
});

describe("the User deletion cascade, Teams leg", () => {
  // Deletes through the webhook's `user.deleted` mutation and returns the
  // deletion instant.
  async function deleteUser(t: T, clerkUserId: string, userId: Id<"users">) {
    expect(await t.mutation(internal.users.deleteFromClerk, { clerkUserId })).toBe("deleted");
    const user = await t.run((ctx) => ctx.db.get("users", userId));
    return user!.deletedAt!;
  }

  test.each(["registration", "active"] as const)(
    "a member's stint ends and the Captain is told, in %s",
    async (status) => {
      const t = testConvex(modules);
      const { competitionId, teamId, captainId, captainStint, memberId, memberStint } =
        await seedRoster(t, status);
      const otherId = await seedUser(t, "user_other");
      const otherStint = await seedTeamMember(t, otherId, teamId, "member");
      await recordToken(t, captainId);
      const before = await stintsOf(t, teamId);

      const at = await deleteUser(t, "user_member", memberId);

      const stints = await stintsOf(t, teamId);
      expect(stints.find((row) => row._id === memberStint)).toMatchObject({
        leftAt: at,
        updatedAt: at,
      });
      for (const id of [captainStint, otherStint]) {
        expect(stints.find((row) => row._id === id)).toEqual(
          before.find((row) => row._id === id),
        );
      }
      const rows = await notificationRows(t);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
        userId: captainId,
        competitionId,
        event: { kind: "memberLeft", teamId, userId: memberId },
      });
      expect(rows[0]).not.toHaveProperty("actorId");
      expect(await pushesFor(t, captainId)).toHaveLength(1);
    },
  );

  test("a Captain hands captaincy to the member with the earliest joinedAt", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, captainId, captainStint, memberStint } = await seedRoster(t);
    await t.run((ctx) => ctx.db.patch(memberStint, { joinedAt: 3000 }));
    const veteranId = await seedUser(t, "user_veteran");
    const veteranStint = await seedTeamMember(t, veteranId, teamId, "member", { joinedAt: 2000 });

    const at = await deleteUser(t, "user_captain", captainId);

    const stints = await stintsOf(t, teamId);
    expect(stints.find((row) => row._id === veteranStint)).toMatchObject({
      role: "captain",
      updatedAt: at,
    });
    expect(stints.find((row) => row._id === memberStint)).toMatchObject({ role: "member" });
    expect(stints.find((row) => row._id === captainStint)).toMatchObject({
      leftAt: at,
      updatedAt: at,
    });
    expect(await t.run((ctx) => ctx.db.get("teams", teamId))).not.toHaveProperty("deletedAt");

    const rows = await notificationRows(t);
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row).toMatchObject({ userId: veteranId, competitionId });
      expect(row).not.toHaveProperty("actorId");
    }
    expect(rows.map((row) => row.event)).toEqual(
      expect.arrayContaining([
        { kind: "captaincyTransferred", teamId },
        { kind: "memberLeft", teamId, userId: captainId },
      ]),
    );
  });

  test("a joinedAt tie hands captaincy to the member inserted first", async () => {
    const t = testConvex(modules);
    const { teamId, captainId, memberStint } = await seedRoster(t);
    const laterId = await seedUser(t, "user_later");
    const laterStint = await seedTeamMember(t, laterId, teamId, "member");

    await deleteUser(t, "user_captain", captainId);

    const stints = await stintsOf(t, teamId);
    expect(stints.find((row) => row._id === memberStint)?.role).toBe("captain");
    expect(stints.find((row) => row._id === laterStint)?.role).toBe("member");
  });

  test("a solo Captain's Team is soft-deleted, silently, leaving its ledger rows", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId, teamId, captainId, memberId, memberStint } =
      await seedRoster(t);
    await t.run((ctx) => ctx.db.patch(memberStint, { leftAt: 1500 }));
    const request = await seedJoinRequest(t, teamId, memberId, {
      initiator: "user",
      status: "pending",
    });
    const inviteeId = await seedUser(t, "user_invitee");
    const invite = await t.run((ctx) =>
      ctx.db.insert("joinRequests", {
        teamId,
        userId: inviteeId,
        competitionId,
        initiator: "team",
        status: "pending",
        expiresAt: 5000,
        createdBy: captainId,
        updatedAt: 1000,
      }),
    );
    // A row naming the Captain on their own Team: the Team's cancellation wins.
    const own = await seedJoinRequest(t, teamId, captainId, {
      initiator: "user",
      status: "pending",
    });
    const ledgerId = await seedLedgerRow(t, teamId, managerId);
    const ledgerBefore = await t.run((ctx) => ctx.db.get("ledger", ledgerId));

    const at = await deleteUser(t, "user_captain", captainId);

    const team = await t.run((ctx) => ctx.db.get("teams", teamId));
    expect(team?.deletedAt).toBe(at);
    expect(team).not.toHaveProperty("deletedBy");
    const stint = (await stintsOf(t, teamId)).find((row) => row.userId === captainId);
    expect(stint?.leftAt).toBe(at);
    for (const id of [request, invite, own]) {
      const row = await t.run((ctx) => ctx.db.get("joinRequests", id));
      expect(row).toMatchObject({ status: "cancelled", resolutionReason: "teamDeleted" });
    }
    expect(await notificationRows(t)).toHaveLength(0);
    expect(await t.run((ctx) => ctx.db.get("ledger", ledgerId))).toEqual(ledgerBefore);
  });

  test("the Deleted User's pending rows in both directions are cancelled, silently", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId: x, captainId } = await seedRoster(t);
    const y = await seedTeam(t, competitionId, managerId, "Bears");
    const bearCaptainId = await seedUser(t, "user_bear_captain");
    await seedTeamMember(t, bearCaptainId, y, "captain");
    const z = await seedTeam(t, competitionId, managerId, "Wolves");
    const userId = await seedUser(t, "user_leaving");
    const request = await seedJoinRequest(t, x, userId, { initiator: "user", status: "pending" });
    const invite = await seedJoinRequest(t, y, userId, { initiator: "team", status: "pending" });
    const rejected = await seedJoinRequest(t, z, userId, { initiator: "user", status: "rejected" });
    const rejectedBefore = await t.run((ctx) => ctx.db.get("joinRequests", rejected));

    const at = await deleteUser(t, "user_leaving", userId);

    for (const id of [request, invite]) {
      const row = await t.run((ctx) => ctx.db.get("joinRequests", id));
      expect(row).toMatchObject({
        status: "cancelled",
        resolutionReason: "userDeleted",
        updatedAt: at,
      });
      expect(row).not.toHaveProperty("respondedAt");
      expect(row).not.toHaveProperty("respondedBy");
    }
    expect(await t.run((ctx) => ctx.db.get("joinRequests", rejected))).toEqual(rejectedBefore);
    const told = (await notificationRows(t)).map((row) => row.userId);
    expect(told).not.toContain(captainId);
    expect(told).not.toContain(bearCaptainId);
  });

  test("keeps a pending invite the Deleted Captain sent to someone else", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, captainId } = await seedRoster(t);
    const inviteeId = await seedUser(t, "user_invitee");
    const invite = await t.run((ctx) =>
      ctx.db.insert("joinRequests", {
        teamId,
        userId: inviteeId,
        competitionId,
        initiator: "team",
        status: "pending",
        expiresAt: 5000,
        createdBy: captainId,
        updatedAt: 1000,
      }),
    );
    const before = await t.run((ctx) => ctx.db.get("joinRequests", invite));

    await deleteUser(t, "user_captain", captainId);

    expect(await t.run((ctx) => ctx.db.get("joinRequests", invite))).toEqual(before);
  });

  test("an ended Competition's Teams are frozen, but roles are still revoked", async () => {
    const t = testConvex(modules);
    const { competitionId, captainId, teamId } = await seedRoster(t, "ended");
    const applicantId = await seedUser(t, "user_applicant");
    await seedJoinRequest(t, teamId, applicantId, { initiator: "user", status: "pending" });
    await seedJoinRequest(t, teamId, captainId, { initiator: "user", status: "pending" });
    await seedCompetitionRole(t, captainId, competitionId, "reviewer");
    const before = await snapshot(t);

    const at = await deleteUser(t, "user_captain", captainId);

    expect(await snapshot(t)).toEqual(before);
    const role = await t.run((ctx) =>
      ctx.db
        .query("competitionRoles")
        .withIndex("by_user", (q) => q.eq("userId", captainId))
        .unique(),
    );
    expect(role?.revokedAt).toBe(at);
  });

  test("runs before the Notifications leg: the stint ends and the preferences go", async () => {
    const t = testConvex(modules);
    const { teamId, captainId, memberId, memberStint } = await seedRoster(t);
    await t.run((ctx) =>
      ctx.db.insert("notificationPreferences", {
        userId: memberId,
        categories: {},
        updatedAt: 1000,
      }),
    );

    const at = await deleteUser(t, "user_member", memberId);

    expect((await t.run((ctx) => ctx.db.get("teamMembers", memberStint)))?.leftAt).toBe(at);
    expect(
      await t.run((ctx) =>
        ctx.db
          .query("notificationPreferences")
          .withIndex("by_user", (q) => q.eq("userId", memberId))
          .collect(),
      ),
    ).toHaveLength(0);
    expect(await notificationRows(t)).toMatchObject([
      { userId: captainId, event: { kind: "memberLeft", teamId, userId: memberId } },
    ]);
  });

  test("a second deletion is alreadyDeleted and writes nothing", async () => {
    const t = testConvex(modules);
    const { teamId, captainId } = await seedRoster(t);
    await seedJoinRequest(t, teamId, captainId, { initiator: "user", status: "pending" });
    await deleteUser(t, "user_captain", captainId);
    const after = {
      ...(await snapshot(t)),
      user: await t.run((ctx) => ctx.db.get("users", captainId)),
    };

    expect(
      await t.mutation(internal.users.deleteFromClerk, { clerkUserId: "user_captain" }),
    ).toBe("alreadyDeleted");
    expect({
      ...(await snapshot(t)),
      user: await t.run((ctx) => ctx.db.get("users", captainId)),
    }).toEqual(after);
  });
});
