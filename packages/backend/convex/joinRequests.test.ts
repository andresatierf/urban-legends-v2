import { JOIN_REQUEST_TTL_MS } from "@urban-legends/domain";
import type { TestConvex } from "convex-test";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { api } from "./_generated/api";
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

const { max: TEAM_MAX } = PRESETS["2026"].config.teamSize;

// Every send schedules the push component's coordinator 250 ms out, and a
// queued push would reach Expo over `fetch`. The notification tests fake timers
// and never advance them; the expiry tests advance them but record no token, so
// the coordinator finds nothing to send. The stub proves no request left.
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
  extra: Partial<Pick<Doc<"users">, "deletedAt" | "firstName" | "email">> = {},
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
  extra: { leftAt?: number } = {},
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

// A row written directly, with no scheduled expiry: it stays pending however
// long the test runs.
function seedJoinRequest(
  t: T,
  teamId: Id<"teams">,
  userId: Id<"users">,
  fields: Pick<Doc<"joinRequests">, "initiator" | "status"> &
    Partial<Pick<Doc<"joinRequests">, "message" | "expiresAt" | "createdBy">>,
) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    return ctx.db.insert("joinRequests", {
      teamId,
      userId,
      competitionId: team!.competitionId,
      expiresAt: Date.now() + JOIN_REQUEST_TTL_MS,
      createdBy: userId,
      updatedAt: 1000,
      ...fields,
    });
  });
}

// Adds members to the Team until its live roster holds `size` stints.
async function fillRoster(t: T, teamId: Id<"teams">, size: number) {
  const live = await t.run(async (ctx) =>
    (
      await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", teamId))
        .collect()
    ).filter((member) => member.leftAt === undefined),
  );
  for (let i = live.length; i < size; i++) {
    const userId = await seedUser(t, `user_fill_${teamId}_${i}`, { firstName: `Fill ${i}` });
    await seedTeamMember(t, userId, teamId, "member");
  }
}

function as(t: T, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

// A registration Competition with its manager, a Team "Foxes" captained by
// user_captain, and user_player who holds nothing in it.
async function seed(t: T) {
  const managerId = await seedUser(t, "user_manager", { firstName: "Manny" });
  const competitionId = await seedCompetition(t, managerId, "registration");
  await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
  const captainId = await seedUser(t, "user_captain", { firstName: "Cap" });
  const teamId = await seedTeam(t, competitionId, captainId, "Foxes");
  await seedTeamMember(t, captainId, teamId, "captain");
  const playerId = await seedUser(t, "user_player", {
    firstName: "Pat",
    email: "pat@example.com",
  });
  return { managerId, competitionId, captainId, teamId, playerId };
}

async function seedAdmin(t: T) {
  const adminId = await seedUser(t, "user_admin", { firstName: "Ada" });
  await seedSystemRole(t, adminId, "admin");
  return adminId;
}

function request(t: T, clerkUserId: string, teamId: Id<"teams">, message?: string) {
  return as(t, clerkUserId).mutation(api.joinRequests.request, {
    teamId,
    ...(message !== undefined && { message }),
  });
}

function invite(
  t: T,
  clerkUserId: string,
  teamId: Id<"teams">,
  userId: Id<"users">,
  message?: string,
) {
  return as(t, clerkUserId).mutation(api.joinRequests.invite, {
    teamId,
    userId,
    ...(message !== undefined && { message }),
  });
}

function respond(
  t: T,
  clerkUserId: string,
  action: "accept" | "reject" | "cancel",
  joinRequestId: Id<"joinRequests">,
) {
  return as(t, clerkUserId).mutation(api.joinRequests[action], { joinRequestId });
}

function joinRequestRows(t: T) {
  return t.run((ctx) => ctx.db.query("joinRequests").collect());
}

function joinRequest(t: T, id: Id<"joinRequests">) {
  return t.run((ctx) => ctx.db.get("joinRequests", id));
}

async function notificationRows(t: T) {
  return (await t.run((ctx) => ctx.db.query("notifications").collect())).map(
    ({ userId, event, competitionId, actorId }) => ({ userId, event, competitionId, actorId }),
  );
}

function recordToken(t: T, userId: Id<"users">) {
  return t.run((ctx) =>
    pushNotifications.recordToken(ctx, { userId, pushToken: `ExponentPushToken[${userId}]` }),
  );
}

async function expectPushQueued(t: T, userId: Id<"users">) {
  const pushes = await t.run((ctx) => pushNotifications.getNotificationsForUser(ctx, { userId }));
  expect(pushes).toHaveLength(1);
}

async function liveStints(t: T, userId: Id<"users">) {
  return (
    await t.run((ctx) =>
      ctx.db
        .query("teamMembers")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
    )
  ).filter((member) => member.leftAt === undefined);
}

describe("joinRequests.request", () => {
  // Each refusal starts from an otherwise valid request, so the named state is
  // the only thing wrong, and none of them writes a row.
  async function expectRefused(t: T, teamId: Id<"teams">, code: string, message?: string) {
    const before = await joinRequestRows(t);
    expect(await refusalCode(request(t, "user_player", teamId, message))).toBe(code);
    expect(await joinRequestRows(t)).toEqual(before);
  }

  test("inserts a pending request and notifies the Captain", async () => {
    const t = testConvex(modules);
    const { competitionId, captainId, teamId, playerId } = await seed(t);
    await recordToken(t, captainId);

    const joinRequestId = await request(t, "user_player", teamId, "  Let me in  ");

    const row = await joinRequest(t, joinRequestId);
    expect(row).toMatchObject({
      teamId,
      userId: playerId,
      competitionId,
      initiator: "user",
      status: "pending",
      message: "Let me in",
      createdBy: playerId,
      expiresAt: Date.now() + JOIN_REQUEST_TTL_MS,
    });
    expect(row).not.toHaveProperty("respondedAt");
    expect(row).not.toHaveProperty("respondedBy");
    expect(await notificationRows(t)).toEqual([
      {
        userId: captainId,
        event: { kind: "joinRequestReceived", joinRequestId, teamId, userId: playerId },
        competitionId,
        actorId: playerId,
      },
    ]);
    await expectPushQueued(t, captainId);
  });

  test("stores a blank message as absent and accepts exactly 280 characters", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");

    const blank = await request(t, "user_player", teamId, "   ");
    const long = await request(t, "user_player", wolves, "x".repeat(280));

    expect(await joinRequest(t, blank)).not.toHaveProperty("message");
    expect((await joinRequest(t, long))?.message).toBe("x".repeat(280));
  });

  test("refuses registrationClosed once the Competition is active", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seed(t);
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "active" }));

    await expectRefused(t, teamId, "registrationClosed");
  });

  test("refuses alreadyOnTeam while the caller has a live stint in the Competition", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId, playerId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    await seedTeamMember(t, playerId, wolves, "member");

    await expectRefused(t, teamId, "alreadyOnTeam");
  });

  test("refuses teamClosed when the Team's joinPolicy is closed", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);
    await t.run((ctx) => ctx.db.patch(teamId, { joinPolicy: "closed" }));

    await expectRefused(t, teamId, "teamClosed");
  });

  test("refuses requestRejected after the Team rejected an earlier request", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    await seedJoinRequest(t, teamId, playerId, { initiator: "user", status: "rejected" });

    await expectRefused(t, teamId, "requestRejected");
  });

  test.each(["user", "team"] as const)(
    "refuses requestPending while a pending %s-initiated row exists for the pair",
    async (initiator) => {
      const t = testConvex(modules);
      const { teamId, playerId } = await seed(t);
      await seedJoinRequest(t, teamId, playerId, { initiator, status: "pending" });

      await expectRefused(t, teamId, "requestPending");
    },
  );

  test("refuses teamFull when the live roster is at config.teamSize.max", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);
    await fillRoster(t, teamId, TEAM_MAX);

    await expectRefused(t, teamId, "teamFull");
  });

  test("refuses invalidMessage over 280 characters", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);

    await expectRefused(t, teamId, "invalidMessage", "x".repeat(281));
  });

  test("a missing or soft-deleted Team is notFound", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    const gone = await seedTeam(t, competitionId, managerId, "Gone");
    await t.run((ctx) => ctx.db.delete("teams", gone));
    const deleted = await seedTeam(t, competitionId, managerId, "Deleted", { deletedAt: 2000 });

    await expectRefused(t, gone, "notFound");
    await expectRefused(t, deleted, "notFound");
  });

  test("a draft's Team is notFound without viewDraft", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seed(t);
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "draft" }));

    await expectRefused(t, teamId, "notFound");
  });
});

describe("joinRequests.invite", () => {
  async function expectRefused(
    t: T,
    clerkUserId: string,
    teamId: Id<"teams">,
    userId: Id<"users">,
    code: string,
    message?: string,
  ) {
    const before = await joinRequestRows(t);
    expect(await refusalCode(invite(t, clerkUserId, teamId, userId, message))).toBe(code);
    expect(await joinRequestRows(t)).toEqual(before);
  }

  test("inserts a pending invite and notifies the invitee only", async () => {
    const t = testConvex(modules);
    const { competitionId, captainId, teamId, playerId } = await seed(t);
    await recordToken(t, playerId);

    const joinRequestId = await invite(t, "user_captain", teamId, playerId, "Join us!");

    const row = await joinRequest(t, joinRequestId);
    expect(row).toMatchObject({
      teamId,
      userId: playerId,
      competitionId,
      initiator: "team",
      status: "pending",
      message: "Join us!",
      createdBy: captainId,
      expiresAt: Date.now() + JOIN_REQUEST_TTL_MS,
    });
    expect(await notificationRows(t)).toEqual([
      {
        userId: playerId,
        event: { kind: "inviteReceived", joinRequestId, teamId },
        competitionId,
        actorId: captainId,
      },
    ]);
    await expectPushQueued(t, playerId);
  });

  test("a member, another Captain and a Spectator are forbidden; an Admin invites", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId, playerId } = await seed(t);
    const memberId = await seedUser(t, "user_member");
    await seedTeamMember(t, memberId, teamId, "member");
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    const otherCaptainId = await seedUser(t, "user_other_captain");
    await seedTeamMember(t, otherCaptainId, wolves, "captain");
    await seedUser(t, "user_spectator");
    const adminId = await seedAdmin(t);

    for (const caller of ["user_member", "user_other_captain", "user_spectator", "user_manager"]) {
      await expectRefused(t, caller, teamId, playerId, "forbidden");
    }
    const joinRequestId = await invite(t, "user_admin", teamId, playerId);
    expect(await joinRequest(t, joinRequestId)).toMatchObject({
      initiator: "team",
      createdBy: adminId,
    });
  });

  test("refuses registrationClosed once the Competition is active", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, playerId } = await seed(t);
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "active" }));

    await expectRefused(t, "user_captain", teamId, playerId, "registrationClosed");
  });

  test("a soft-deleted Team is notFound, even to an Admin", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, playerId } = await seed(t);
    const deleted = await seedTeam(t, competitionId, managerId, "Deleted", { deletedAt: 2000 });
    await seedAdmin(t);

    await expectRefused(t, "user_admin", deleted, playerId, "notFound");
  });

  test("refuses notFound for a nonexistent User and userDeleted for a Deleted User", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);
    const goneId = await seedUser(t, "user_gone");
    await t.run((ctx) => ctx.db.delete("users", goneId));
    const deletedId = await seedUser(t, "user_deleted", { deletedAt: 2000 });

    await expectRefused(t, "user_captain", teamId, goneId, "notFound");
    await expectRefused(t, "user_captain", teamId, deletedId, "userDeleted");
  });

  test("refuses alreadyOnTeam while the invitee has a live stint in the Competition", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId, playerId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    await seedTeamMember(t, playerId, wolves, "member");

    await expectRefused(t, "user_captain", teamId, playerId, "alreadyOnTeam");
  });

  test.each(["user", "team"] as const)(
    "refuses requestPending while a pending %s-initiated row exists for the pair",
    async (initiator) => {
      const t = testConvex(modules);
      const { teamId, playerId } = await seed(t);
      await seedJoinRequest(t, teamId, playerId, { initiator, status: "pending" });

      await expectRefused(t, "user_captain", teamId, playerId, "requestPending");
    },
  );

  test("refuses teamFull when the live roster is at config.teamSize.max", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    await fillRoster(t, teamId, TEAM_MAX);

    await expectRefused(t, "user_captain", teamId, playerId, "teamFull");
  });

  test("refuses invalidMessage over 280 characters", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);

    await expectRefused(t, "user_captain", teamId, playerId, "invalidMessage", "x".repeat(281));
  });

  test("a rejected request does not block an invite", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    await seedJoinRequest(t, teamId, playerId, { initiator: "user", status: "rejected" });

    const joinRequestId = await invite(t, "user_captain", teamId, playerId);
    expect((await joinRequest(t, joinRequestId))?.status).toBe("pending");
  });
});

// These advance timers, so no test here records a push token: with none, the
// coordinator the sends scheduled finds nothing to deliver.
describe("joinRequests.expire", () => {
  async function runExpiry(t: T) {
    vi.advanceTimersByTime(JOIN_REQUEST_TTL_MS);
    await t.finishAllScheduledFunctions(vi.runAllTimers);
  }

  test("a request left pending expires at expiresAt", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);
    const joinRequestId = await request(t, "user_player", teamId);

    await runExpiry(t);

    const row = await joinRequest(t, joinRequestId);
    expect(row?.status).toBe("expired");
    expect(row?.respondedAt).toBeTypeOf("number");
    expect(row).not.toHaveProperty("respondedBy");
    expect(row).not.toHaveProperty("resolutionReason");
  });

  test("an invite left pending expires at expiresAt", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const joinRequestId = await invite(t, "user_captain", teamId, playerId);

    await runExpiry(t);

    const row = await joinRequest(t, joinRequestId);
    expect(row?.status).toBe("expired");
    expect(row?.respondedAt).toBeTypeOf("number");
    expect(row).not.toHaveProperty("respondedBy");
  });

  test("a row resolved before the timer fires is left as it is", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);
    const joinRequestId = await request(t, "user_player", teamId);
    await respond(t, "user_player", "cancel", joinRequestId);
    const cancelled = await joinRequest(t, joinRequestId);

    await runExpiry(t);

    expect(cancelled?.status).toBe("cancelled");
    expect(await joinRequest(t, joinRequestId)).toEqual(cancelled);
  });

  test("its wide event names the scheduled job that ran it", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);
    await request(t, "user_player", teamId);
    const jobs = await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect());
    const job = jobs.find(({ name }) => name.includes("expire"));
    const log = vi.spyOn(console, "log").mockImplementation(() => {});

    await runExpiry(t);

    const events = log.mock.calls.map(([line]) => JSON.parse(line as string));
    log.mockRestore();
    expect(events).toEqual([
      expect.objectContaining({
        function: "joinRequests:expire",
        function_type: "mutation",
        trigger: "scheduler",
        scheduled_job_id: job!._id,
        outcome: "success",
      }),
    ]);
  });
});

describe("joinRequests.accept", () => {
  test("the Captain or an Admin accepts a request; the requester and others cannot", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId, playerId } = await seed(t);
    await seedAdmin(t);
    await seedUser(t, "user_other");
    const byCaptain = await request(t, "user_player", teamId);

    for (const caller of ["user_player", "user_other", "user_manager"]) {
      expect(await refusalCode(respond(t, caller, "accept", byCaptain))).toBe("forbidden");
    }
    await respond(t, "user_captain", "accept", byCaptain);
    expect((await joinRequest(t, byCaptain))?.status).toBe("accepted");

    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    const wolfCaptain = await seedUser(t, "user_wolf");
    await seedTeamMember(t, wolfCaptain, wolves, "captain");
    const secondId = await seedUser(t, "user_second");
    const byAdmin = await request(t, "user_second", wolves);
    await respond(t, "user_admin", "accept", byAdmin);
    expect((await joinRequest(t, byAdmin))?.status).toBe("accepted");
    expect(await liveStints(t, secondId)).toHaveLength(1);
    expect(await liveStints(t, playerId)).toHaveLength(1);
  });

  test("the invitee accepts an invite; the Captain, an Admin and others cannot", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    await seedAdmin(t);
    await seedUser(t, "user_other");
    const joinRequestId = await invite(t, "user_captain", teamId, playerId);

    for (const caller of ["user_captain", "user_admin", "user_other"]) {
      expect(await refusalCode(respond(t, caller, "accept", joinRequestId))).toBe("forbidden");
    }
    await respond(t, "user_player", "accept", joinRequestId);
    expect((await joinRequest(t, joinRequestId))?.status).toBe("accepted");
  });

  test("a nonexistent JoinRequest is notFound", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const joinRequestId = await seedJoinRequest(t, teamId, playerId, {
      initiator: "user",
      status: "pending",
    });
    await t.run((ctx) => ctx.db.delete("joinRequests", joinRequestId));

    expect(await refusalCode(respond(t, "user_captain", "accept", joinRequestId))).toBe("notFound");
  });

  test.each(["rejected", "cancelled", "accepted"] as const)(
    "refuses requestResolved for a %s row",
    async (status) => {
      const t = testConvex(modules);
      const { teamId, playerId } = await seed(t);
      const joinRequestId = await seedJoinRequest(t, teamId, playerId, {
        initiator: "user",
        status,
      });

      expect(await refusalCode(respond(t, "user_captain", "accept", joinRequestId))).toBe(
        "requestResolved",
      );
      expect(await liveStints(t, playerId)).toHaveLength(0);
    },
  );

  test("refuses registrationClosed once the Competition is active", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, playerId } = await seed(t);
    const joinRequestId = await request(t, "user_player", teamId);
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "active" }));

    expect(await refusalCode(respond(t, "user_captain", "accept", joinRequestId))).toBe(
      "registrationClosed",
    );
    expect(await liveStints(t, playerId)).toHaveLength(0);
  });

  test("refuses requestExpired from expiresAt on, before the expiry has run", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const joinRequestId = await request(t, "user_player", teamId);
    const row = await joinRequest(t, joinRequestId);
    vi.setSystemTime(row!.expiresAt);

    expect(await refusalCode(respond(t, "user_captain", "accept", joinRequestId))).toBe(
      "requestExpired",
    );
    expect((await joinRequest(t, joinRequestId))?.status).toBe("pending");
    expect(await liveStints(t, playerId)).toHaveLength(0);
  });

  test("refuses alreadyOnTeam when the User has joined another Team since", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId, playerId } = await seed(t);
    const joinRequestId = await invite(t, "user_captain", teamId, playerId);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    await seedTeamMember(t, playerId, wolves, "member");

    expect(await refusalCode(respond(t, "user_player", "accept", joinRequestId))).toBe(
      "alreadyOnTeam",
    );
  });

  test("refuses teamFull when the roster filled after the row was created", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const joinRequestId = await request(t, "user_player", teamId);
    await fillRoster(t, teamId, TEAM_MAX);

    expect(await refusalCode(respond(t, "user_captain", "accept", joinRequestId))).toBe("teamFull");
    expect(await liveStints(t, playerId)).toHaveLength(0);
  });

  test("adds the User as a member and cancels their other pending rows there", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, captainId, teamId, playerId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    const bears = await seedTeam(t, competitionId, managerId, "Bears");
    const other = await seedCompetition(t, managerId, "registration");
    const elsewhere = await seedTeam(t, other, managerId, "Elsewhere");
    const otherUserId = await seedUser(t, "user_other");

    const joinRequestId = await request(t, "user_player", teamId);
    const request2 = await seedJoinRequest(t, wolves, playerId, {
      initiator: "user",
      status: "pending",
    });
    const invite2 = await seedJoinRequest(t, bears, playerId, {
      initiator: "team",
      status: "pending",
    });
    const otherCompetition = await seedJoinRequest(t, elsewhere, playerId, {
      initiator: "user",
      status: "pending",
    });
    const otherUser = await seedJoinRequest(t, wolves, otherUserId, {
      initiator: "user",
      status: "pending",
    });
    const before = await notificationRows(t);

    await respond(t, "user_captain", "accept", joinRequestId);

    const row = await joinRequest(t, joinRequestId);
    expect(row).toMatchObject({
      status: "accepted",
      respondedAt: Date.now(),
      respondedBy: captainId,
    });
    expect(row).not.toHaveProperty("resolutionReason");
    const stints = await liveStints(t, playerId);
    expect(stints).toHaveLength(1);
    expect(stints[0]).toMatchObject({
      teamId,
      competitionId,
      role: "member",
      joinedAt: Date.now(),
      createdBy: captainId,
    });

    for (const id of [request2, invite2]) {
      const cancelled = await joinRequest(t, id);
      expect(cancelled).toMatchObject({
        status: "cancelled",
        resolutionReason: "acceptedElsewhere",
      });
      expect(cancelled).not.toHaveProperty("respondedBy");
    }
    for (const id of [otherCompetition, otherUser]) {
      expect((await joinRequest(t, id))?.status).toBe("pending");
    }
    // Only the accept's own notification: the cascade is silent.
    const written = (await notificationRows(t)).slice(before.length);
    expect(written.map((n) => n.event.kind)).toEqual(["joinRequestAccepted"]);
  });

  test("accepting a request notifies the requester and every other live member", async () => {
    const t = testConvex(modules);
    const { competitionId, captainId, teamId, playerId } = await seed(t);
    const memberId = await seedUser(t, "user_member");
    await seedTeamMember(t, memberId, teamId, "member");
    const formerId = await seedUser(t, "user_former");
    await seedTeamMember(t, formerId, teamId, "member", { leftAt: 2000 });
    const joinRequestId = await request(t, "user_player", teamId);
    const before = await notificationRows(t);
    await recordToken(t, playerId);

    await respond(t, "user_captain", "accept", joinRequestId);

    expect((await notificationRows(t)).slice(before.length)).toEqual([
      {
        userId: playerId,
        event: { kind: "joinRequestAccepted", teamId },
        competitionId,
        actorId: captainId,
      },
      {
        userId: memberId,
        event: { kind: "memberJoined", teamId, userId: playerId },
        competitionId,
        actorId: captainId,
      },
    ]);
    await expectPushQueued(t, playerId);
  });

  test("accepting an invite notifies the Captain and the roster minus the joiner", async () => {
    const t = testConvex(modules);
    const { competitionId, captainId, teamId, playerId } = await seed(t);
    const memberId = await seedUser(t, "user_member");
    await seedTeamMember(t, memberId, teamId, "member");
    const formerId = await seedUser(t, "user_former");
    await seedTeamMember(t, formerId, teamId, "member", { leftAt: 2000 });
    const joinRequestId = await invite(t, "user_captain", teamId, playerId);
    const before = await notificationRows(t);
    await recordToken(t, memberId);

    await respond(t, "user_player", "accept", joinRequestId);

    const written = (await notificationRows(t)).slice(before.length);
    expect(written).toEqual([
      {
        userId: captainId,
        event: { kind: "inviteAccepted", teamId, userId: playerId },
        competitionId,
        actorId: playerId,
      },
      ...[captainId, memberId].map((userId) => ({
        userId,
        event: { kind: "memberJoined", teamId, userId: playerId },
        competitionId,
        actorId: playerId,
      })),
    ]);
    expect(written.some((n) => n.userId === playerId || n.userId === formerId)).toBe(false);
    await expectPushQueued(t, memberId);
  });
});

describe("joinRequests.reject", () => {
  test("follows the accept who-may rules", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    await seedAdmin(t);
    await seedUser(t, "user_other");
    const requestId = await request(t, "user_player", teamId);

    for (const caller of ["user_player", "user_other"]) {
      expect(await refusalCode(respond(t, caller, "reject", requestId))).toBe("forbidden");
    }
    await respond(t, "user_admin", "reject", requestId);
    expect((await joinRequest(t, requestId))?.status).toBe("rejected");

    const inviteId = await invite(t, "user_captain", teamId, playerId);
    for (const caller of ["user_captain", "user_admin", "user_other"]) {
      expect(await refusalCode(respond(t, caller, "reject", inviteId))).toBe("forbidden");
    }
  });

  test("a nonexistent JoinRequest is notFound; a resolved one is requestResolved", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const gone = await seedJoinRequest(t, teamId, playerId, {
      initiator: "user",
      status: "pending",
    });
    await t.run((ctx) => ctx.db.delete("joinRequests", gone));
    const accepted = await seedJoinRequest(t, teamId, playerId, {
      initiator: "user",
      status: "accepted",
    });

    expect(await refusalCode(respond(t, "user_captain", "reject", gone))).toBe("notFound");
    expect(await refusalCode(respond(t, "user_captain", "reject", accepted))).toBe(
      "requestResolved",
    );
  });

  test("a rejected request notifies the requester and locks out their next request", async () => {
    const t = testConvex(modules);
    const { competitionId, captainId, teamId, playerId } = await seed(t);
    const joinRequestId = await request(t, "user_player", teamId);
    const before = await notificationRows(t);
    await recordToken(t, playerId);

    await respond(t, "user_captain", "reject", joinRequestId);

    const row = await joinRequest(t, joinRequestId);
    expect(row).toMatchObject({
      status: "rejected",
      respondedAt: Date.now(),
      respondedBy: captainId,
    });
    expect((await notificationRows(t)).slice(before.length)).toEqual([
      {
        userId: playerId,
        event: { kind: "joinRequestRejected", teamId },
        competitionId,
        actorId: captainId,
      },
    ]);
    await expectPushQueued(t, playerId);
    expect(await refusalCode(request(t, "user_player", teamId))).toBe("requestRejected");
  });

  test("a declined invite is silent and does not lock out a request", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const joinRequestId = await invite(t, "user_captain", teamId, playerId);
    const before = await notificationRows(t);

    await respond(t, "user_player", "reject", joinRequestId);

    expect(await joinRequest(t, joinRequestId)).toMatchObject({
      status: "rejected",
      respondedBy: playerId,
    });
    expect(await notificationRows(t)).toEqual(before);
    const requestId = await request(t, "user_player", teamId);
    expect((await joinRequest(t, requestId))?.status).toBe("pending");
  });
});

describe("joinRequests.cancel", () => {
  test("the requester cancels their request; the Captain is forbidden", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const joinRequestId = await request(t, "user_player", teamId);
    const before = await notificationRows(t);

    expect(await refusalCode(respond(t, "user_captain", "cancel", joinRequestId))).toBe(
      "forbidden",
    );
    await respond(t, "user_player", "cancel", joinRequestId);

    const row = await joinRequest(t, joinRequestId);
    expect(row).toMatchObject({
      status: "cancelled",
      respondedAt: Date.now(),
      respondedBy: playerId,
    });
    expect(row).not.toHaveProperty("resolutionReason");
    expect(await notificationRows(t)).toEqual(before);
  });

  test("a later Captain cancels an earlier Captain's invite; the invitee cannot", async () => {
    const t = testConvex(modules);
    const { captainId, teamId, playerId } = await seed(t);
    const joinRequestId = await invite(t, "user_captain", teamId, playerId);
    // Captaincy swap: the old Captain's stint ends, a new one starts.
    await t.run(async (ctx) => {
      const stint = await ctx.db
        .query("teamMembers")
        .withIndex("by_team_and_user", (q) => q.eq("teamId", teamId).eq("userId", captainId))
        .unique();
      await ctx.db.patch(stint!._id, { role: "member" });
    });
    const newCaptainId = await seedUser(t, "user_new_captain");
    await seedTeamMember(t, newCaptainId, teamId, "captain");
    const before = await notificationRows(t);

    expect(await refusalCode(respond(t, "user_player", "cancel", joinRequestId))).toBe("forbidden");
    expect(await refusalCode(respond(t, "user_captain", "cancel", joinRequestId))).toBe(
      "forbidden",
    );
    await respond(t, "user_new_captain", "cancel", joinRequestId);

    const row = await joinRequest(t, joinRequestId);
    expect(row).toMatchObject({
      status: "cancelled",
      createdBy: captainId,
      respondedBy: newCaptainId,
    });
    expect(row).not.toHaveProperty("resolutionReason");
    expect(await notificationRows(t)).toEqual(before);
  });

  test("an Admin cancels an invite", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const adminId = await seedAdmin(t);
    const joinRequestId = await invite(t, "user_captain", teamId, playerId);

    await respond(t, "user_admin", "cancel", joinRequestId);

    expect(await joinRequest(t, joinRequestId)).toMatchObject({
      status: "cancelled",
      respondedBy: adminId,
    });
  });

  test("a nonexistent JoinRequest is notFound; a resolved one is requestResolved", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const gone = await seedJoinRequest(t, teamId, playerId, {
      initiator: "user",
      status: "pending",
    });
    await t.run((ctx) => ctx.db.delete("joinRequests", gone));
    const expired = await seedJoinRequest(t, teamId, playerId, {
      initiator: "user",
      status: "expired",
    });

    expect(await refusalCode(respond(t, "user_player", "cancel", gone))).toBe("notFound");
    expect(await refusalCode(respond(t, "user_player", "cancel", expired))).toBe("requestResolved");
  });
});

describe("teams.requests", () => {
  test("a non-Captain is forbidden", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);
    const memberId = await seedUser(t, "user_member");
    await seedTeamMember(t, memberId, teamId, "member");

    for (const caller of ["user_member", "user_player", "user_manager"]) {
      expect(await refusalCode(as(t, caller).query(api.teams.requests, { teamId }))).toBe(
        "forbidden",
      );
    }
  });

  test("lists the Team's pending requests and invites in creation order", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, captainId, teamId, playerId } = await seed(t);
    const secondId = await seedUser(t, "user_second", { firstName: "Sam" });
    const inviteeId = await seedUser(t, "user_invitee", { firstName: "Ivy" });
    const resolvedId = await seedUser(t, "user_resolved");
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");

    const first = await seedJoinRequest(t, teamId, playerId, {
      initiator: "user",
      status: "pending",
      message: "Let me in",
      expiresAt: 7000,
    });
    const second = await seedJoinRequest(t, teamId, secondId, {
      initiator: "user",
      status: "pending",
      expiresAt: 8000,
    });
    const invited = await seedJoinRequest(t, teamId, inviteeId, {
      initiator: "team",
      status: "pending",
      expiresAt: 9000,
      createdBy: captainId,
    });
    for (const status of ["rejected", "cancelled", "expired", "accepted"] as const) {
      await seedJoinRequest(t, teamId, resolvedId, { initiator: "user", status });
    }
    await seedJoinRequest(t, wolves, resolvedId, { initiator: "user", status: "pending" });

    expect(await as(t, "user_captain").query(api.teams.requests, { teamId })).toEqual({
      requests: [
        {
          joinRequestId: first,
          userId: playerId,
          user: { displayName: "Pat" },
          message: "Let me in",
          expiresAt: 7000,
          createdBy: playerId,
        },
        {
          joinRequestId: second,
          userId: secondId,
          user: { displayName: "Sam" },
          expiresAt: 8000,
          createdBy: secondId,
        },
      ],
      invites: [
        {
          joinRequestId: invited,
          userId: inviteeId,
          user: { displayName: "Ivy" },
          expiresAt: 9000,
          createdBy: captainId,
        },
      ],
    });
  });

  test("a soft-deleted Team is notFound to an Admin", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId } = await seed(t);
    const deleted = await seedTeam(t, competitionId, managerId, "Deleted", { deletedAt: 2000 });
    await seedAdmin(t);

    expect(
      await refusalCode(as(t, "user_admin").query(api.teams.requests, { teamId: deleted })),
    ).toBe("notFound");
  });
});

describe("teams.searchInvitees", () => {
  const search = (t: T, teamId: Id<"teams">, query: string, caller = "user_captain") =>
    as(t, caller).query(api.teams.searchInvitees, { teamId, query });

  test("a non-Captain is forbidden", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);

    for (const caller of ["user_player", "user_manager"]) {
      expect(await refusalCode(search(t, teamId, "pat", caller))).toBe("forbidden");
    }
  });

  test("matches a display-name substring in any case, or an exact email in any case", async () => {
    const t = testConvex(modules);
    const { teamId, playerId } = await seed(t);
    const patriciaId = await seedUser(t, "user_patricia", {
      firstName: "Patricia",
      email: "trish@example.com",
    });

    expect(await search(t, teamId, "  PAT ")).toEqual([
      { userId: playerId, displayName: "Pat" },
      { userId: patriciaId, displayName: "Patricia" },
    ]);
    expect(await search(t, teamId, "TRISH@Example.com")).toEqual([
      { userId: patriciaId, displayName: "Patricia" },
    ]);
    expect(await search(t, teamId, "example.com")).toEqual([]);
    expect(await search(t, teamId, "trish")).toEqual([]);
  });

  test("excludes Deleted Users and live stints in the Competition, and nobody else", async () => {
    const t = testConvex(modules);
    const { competitionId, managerId, teamId } = await seed(t);
    const wolves = await seedTeam(t, competitionId, managerId, "Wolves");
    const other = await seedCompetition(t, managerId, "registration");
    const elsewhere = await seedTeam(t, other, managerId, "Elsewhere");

    await seedUser(t, "user_deleted", { firstName: "Zed Deleted", deletedAt: 2000 });
    const ownMember = await seedUser(t, "user_own", { firstName: "Zed Own" });
    await seedTeamMember(t, ownMember, teamId, "member");
    const wolf = await seedUser(t, "user_wolf", { firstName: "Zed Wolf" });
    await seedTeamMember(t, wolf, wolves, "member");
    const former = await seedUser(t, "user_former", { firstName: "Zed Former" });
    await seedTeamMember(t, former, wolves, "member", { leftAt: 2000 });
    const away = await seedUser(t, "user_away", { firstName: "Zed Away" });
    await seedTeamMember(t, away, elsewhere, "captain");

    const results = await search(t, teamId, "zed");
    expect(results).toEqual([
      { userId: former, displayName: "Zed Former" },
      { userId: away, displayName: "Zed Away" },
    ]);
    for (const result of results) {
      expect(Object.keys(result).sort()).toEqual(["displayName", "userId"]);
    }
  });

  test("caps at 20 results, and a blank query returns none", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);
    for (let i = 0; i < 25; i++) await seedUser(t, `user_many_${i}`, { firstName: `Many ${i}` });

    expect(await search(t, teamId, "many")).toHaveLength(20);
    expect(await search(t, teamId, "")).toEqual([]);
    expect(await search(t, teamId, "   ")).toEqual([]);
  });
});
