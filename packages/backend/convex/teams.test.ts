import { convexTest, type TestConvex } from "convex-test";
import { ConvexError } from "convex/values";
import { describe, expect, test } from "vitest";

import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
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

type T = TestConvex<typeof schema>;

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
  await t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    await ctx.db.insert("teamMembers", {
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

describe("teams.create", () => {
  const create = (
    t: T,
    clerkUserId: string,
    args: { competitionId: Id<"competitions">; name: string },
  ) => as(t, clerkUserId).mutation(api.teams.create, { joinPolicy: "open", ...args });

  test("inserts the Team and makes the caller its Captain", async () => {
    const t = convexTest(schema, modules);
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
      const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
    const managerId = await seedUser(t, "user_manager");
    const competitionId = await seedCompetition(t, managerId, "draft");
    await seedUser(t, "user_player");

    expect(await refusalCode(create(t, "user_player", { competitionId, name: "Foxes" }))).toBe(
      "notFound",
    );
  });

  test("refuses alreadyOnTeam while the caller has a live stint in the Competition", async () => {
    const t = convexTest(schema, modules);
    const { competitionId, managerId, userId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    await seedTeamMember(t, userId, wolves, "member");

    expect(await refusalCode(create(t, "user_player", { competitionId, name: "Foxes" }))).toBe(
      "alreadyOnTeam",
    );
    expect(await teamRows(t)).toHaveLength(1);
  });

  test("a caller whose stint has ended may create", async () => {
    const t = convexTest(schema, modules);
    const { competitionId, managerId, userId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    await seedTeamMember(t, userId, wolves, "member", { leftAt: 2000 });

    const teamId = await create(t, "user_player", { competitionId, name: "Foxes" });
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.name).toBe("Foxes");
  });

  test.each(["", "   ", "x".repeat(41)])("refuses invalidName for %j", async (name) => {
    const t = convexTest(schema, modules);
    const { competitionId } = await seed(t);

    expect(await refusalCode(create(t, "user_player", { competitionId, name }))).toBe(
      "invalidName",
    );
    expect(await teamRows(t)).toHaveLength(0);
  });

  test("accepts exactly 40 characters and stores the name trimmed", async () => {
    const t = convexTest(schema, modules);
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
      const t = convexTest(schema, modules);
      const { competitionId, managerId } = await seed(t);
      await seedTeam(t, competitionId, managerId, "Foxes");

      expect(await refusalCode(create(t, "user_player", { competitionId, name }))).toBe(
        "nameTaken",
      );
    },
  );

  test("a soft-deleted Team's name is free", async () => {
    const t = convexTest(schema, modules);
    const { competitionId, managerId } = await seed(t);
    await seedTeam(t, competitionId, managerId, "Foxes", { deletedAt: 2000 });

    const teamId = await create(t, "user_player", { competitionId, name: "Foxes" });
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.name).toBe("Foxes");
  });

  test("a name held in another Competition is free", async () => {
    const t = convexTest(schema, modules);
    const { competitionId, managerId } = await seed(t);
    const other = await seedCompetition(t, managerId, "registration");
    await seedTeam(t, other, managerId, "Foxes");

    const teamId = await create(t, "user_player", { competitionId, name: "Foxes" });
    expect((await t.run((ctx) => ctx.db.get("teams", teamId)))?.competitionId).toBe(
      competitionId,
    );
  });

  test("cancels the creator's pending requests and invites in this Competition only", async () => {
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
    const { competitionId, managerId, userId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    await seedJoinRequest(t, wolves, userId, { initiator: "team", status: "pending" });

    await create(t, "user_player", { competitionId, name: "Foxes" });

    expect(await t.run((ctx) => ctx.db.query("notifications").collect())).toHaveLength(0);
  });

  test("signed out is unauthenticated; a deleted User is userDeleted", async () => {
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
    const { competitionId } = await seed(t);
    await t.run((ctx) => ctx.db.delete("competitions", competitionId));

    expect(await refusalCode(t.query(api.teams.listForViewer, { competitionId }))).toBe(
      "notFound",
    );
  });
});

describe("teams.get", () => {
  test("returns the Team with its live roster, Captain first, signed out", async () => {
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
    const { competitionId, managerId } = await seed(t);
    const teamId = await seedTeam(t, competitionId, managerId, "Foxes");

    expect(await as(t, "user_manager").query(api.teams.get, { teamId })).not.toHaveProperty(
      "deletedAt",
    );
  });

  test("a draft's Team is notFound without viewDraft", async () => {
    const t = convexTest(schema, modules);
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
    const t = convexTest(schema, modules);
    const { competitionId, managerId } = await seed(t);
    const teamId = await seedTeam(t, competitionId, managerId, "Foxes");
    await t.run((ctx) => ctx.db.delete("teams", teamId));

    expect(await refusalCode(t.query(api.teams.get, { teamId }))).toBe("notFound");
  });
});
