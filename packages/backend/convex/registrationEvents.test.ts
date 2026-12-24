import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { connectPosthog, sentEvents } from "../testing/posthog";
import { api, internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { PRESETS } from "./presets";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

// The product events of Team registration and push tokens, as PostHog receives them.

const modules = import.meta.glob("./**/*.*s");
const NOW = Date.UTC(2026, 0, 5, 12);
const HOUR = 3_600_000;

const fetchStub = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.spyOn(console, "log").mockImplementation(() => {});
  fetchStub.mockImplementation(async () => Response.json({ results: {} }));
  vi.stubGlobal("fetch", fetchStub);
  // Every wide event is dropped, so that what arrives is unsampled.
  vi.stubEnv("POSTHOG_SUCCESS_SAMPLE_RATE", "0");
});

afterEach(() => {
  vi.clearAllTimers();
  fetchStub.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

const as = (t: TestBackend, clerkUserId: string) => t.withIdentity({ subject: clerkUserId });

// What was sent since the last look. It runs the sends that are due and leaves a JoinRequest's expiry,
// days away, alone.
async function sent(t: TestBackend) {
  await vi.advanceTimersByTimeAsync(1);
  await t.finishInProgressScheduledFunctions();
  const events = await sentEvents(fetchStub.mock.calls);
  fetchStub.mockClear();
  return events;
}

// The events' names and own properties, without what every product event shares. Sorted by name: a send's
// events arrive in any order.
async function transitions(t: TestBackend) {
  return (await sent(t))
    .map(({ event, properties }) => {
      const { kind, open_ms, team_id, join_policy, cause } = properties;
      return JSON.parse(JSON.stringify({ event, kind, open_ms, team_id, join_policy, cause }));
    })
    .sort((a, b) => a.event.localeCompare(b.event));
}

function seedUser(t: TestBackend, clerkUserId: string) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: NOW, updatedAt: NOW }),
  );
}

// A registration Competition with its manager, the Team Foxes captained by user_captain, and
// user_player, who is on no Team.
async function seed(t: TestBackend) {
  const managerId = await seedUser(t, "user_manager");
  const captainId = await seedUser(t, "user_captain");
  const playerId = await seedUser(t, "user_player");
  const competitionId = await t.run(async (ctx) => {
    const id = await ctx.db.insert("competitions", {
      name: "Urban Legends 2026",
      description: "The annual run.",
      status: "registration",
      startsAt: NOW + HOUR,
      endsAt: NOW + 1000 * HOUR,
      registrationOpensAt: NOW - HOUR,
      registrationClosesAt: NOW + HOUR,
      config: PRESETS["2026"].config,
      configVersion: 1,
      createdBy: managerId,
      updatedAt: NOW,
    });
    await ctx.db.insert("competitionRoles", {
      userId: managerId,
      competitionId: id,
      role: "competition_manager",
      createdBy: managerId,
      updatedAt: NOW,
    });
    return id;
  });
  const teamId = await seedTeam(t, competitionId, captainId, "Foxes");
  return { managerId, captainId, playerId, competitionId, teamId };
}

async function seedTeam(
  t: TestBackend,
  competitionId: Id<"competitions">,
  captainId: Id<"users">,
  name: string,
) {
  const teamId = await t.run((ctx) =>
    ctx.db.insert("teams", {
      competitionId,
      name,
      joinPolicy: "open",
      createdBy: captainId,
      updatedAt: NOW,
    }),
  );
  await seedMember(t, teamId, captainId, "captain");
  return teamId;
}

function seedMember(
  t: TestBackend,
  teamId: Id<"teams">,
  userId: Id<"users">,
  role: Doc<"teamMembers">["role"] = "member",
) {
  return t.run(async (ctx) => {
    const { competitionId } = (await ctx.db.get("teams", teamId))!;
    await ctx.db.insert("teamMembers", {
      teamId,
      userId,
      competitionId,
      role,
      joinedAt: NOW,
      createdBy: userId,
      updatedAt: NOW,
    });
  });
}

function connected(): TestBackend {
  const t = testConvex(modules);
  connectPosthog(t);
  return t;
}

const request = (t: TestBackend, teamId: Id<"teams">, clerkUserId = "user_player") =>
  as(t, clerkUserId).mutation(api.joinRequests.request, { teamId, message: "Let me in" });
const invite = (t: TestBackend, teamId: Id<"teams">, userId: Id<"users">) =>
  as(t, "user_captain").mutation(api.joinRequests.invite, { teamId, userId });

describe("a JoinRequest", () => {
  test("is created as a request or an invite, in its caller's name and call", async () => {
    const t = connected();
    const { competitionId, teamId } = await seed(t);
    const inviteeId = await seedUser(t, "user_invitee");
    vi.stubEnv("POSTHOG_SUCCESS_SAMPLE_RATE", "1");

    await as(t, "user_player").mutation(api.joinRequests.request, {
      teamId,
      message: "Let me in",
      _client: { session_id: "session_1", platform: "ios", release: "0123456789ab" },
    });

    const events = await sent(t);
    const wide = events.find(({ event }) => event === "function_called")!;
    const created = events.find(({ event }) => event === "join_request_created")!;
    expect(events).toHaveLength(2);
    expect(created).toMatchObject({ distinct_id: "user_player", session_id: "session_1" });
    expect(created.properties).toMatchObject({
      kind: "request",
      competition_id: competitionId,
      request_id: wide.properties["request_id"],
      platform: "ios",
      environment: "dev",
      release: expect.any(String),
      sample_rate: 1,
    });
    expect(JSON.stringify(created)).not.toMatch(/Let me in|Foxes/);

    vi.stubEnv("POSTHOG_SUCCESS_SAMPLE_RATE", "0");
    await invite(t, teamId, inviteeId);
    expect(await transitions(t)).toEqual([{ event: "join_request_created", kind: "invite" }]);
  });

  test.each([
    ["accept", "user_captain", "join_request_accepted"],
    ["reject", "user_captain", "join_request_rejected"],
    ["cancel", "user_player", "join_request_cancelled"],
  ] as const)("says how long it was open on %s", async (action, clerkUserId, event) => {
    const t = connected();
    const { teamId } = await seed(t);
    const joinRequestId = await request(t, teamId);
    await sent(t);

    vi.setSystemTime(NOW + HOUR);
    await as(t, clerkUserId).mutation(api.joinRequests[action], { joinRequestId });

    expect(await transitions(t)).toEqual([{ event, kind: "request", open_ms: HOUR }]);
  });

  test("expires on schedule, in the scheduler's call and no session", async () => {
    const t = connected();
    const { competitionId, playerId, teamId } = await seed(t);
    await as(t, "user_captain").mutation(api.joinRequests.invite, {
      teamId,
      userId: playerId,
      _client: { session_id: "session_1", platform: "web", release: "0123456789ab" },
    });
    await sent(t);
    vi.stubEnv("POSTHOG_SUCCESS_SAMPLE_RATE", "1");

    await t.finishAllScheduledFunctions(vi.runAllTimers);

    const events = await sentEvents(fetchStub.mock.calls);
    const wide = events.find(({ event }) => event === "function_called")!;
    const expired = events.find(({ event }) => event === "join_request_expired")!;
    expect(events).toHaveLength(2);
    expect(wide.properties).toMatchObject({
      function: "joinRequests:expire",
      trigger: "scheduler",
    });
    expect(expired.properties).toMatchObject({
      kind: "invite",
      open_ms: 7 * 24 * HOUR,
      competition_id: competitionId,
      request_id: wide.properties["request_id"],
      platform: "backend",
    });
    for (const event of events) expect(event).not.toHaveProperty("session_id");
  });

  test("resolved before its expiry does not also expire", async () => {
    const t = connected();
    const { teamId } = await seed(t);
    const joinRequestId = await request(t, teamId);
    await as(t, "user_player").mutation(api.joinRequests.cancel, { joinRequestId });
    await sent(t);

    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(await sentEvents(fetchStub.mock.calls)).toEqual([]);
  });

  test("is cancelled when its User joins another Team", async () => {
    const t = connected();
    const { competitionId, playerId, teamId } = await seed(t);
    const bears = await seedTeam(t, competitionId, await seedUser(t, "user_bear"), "Bears");
    await invite(t, teamId, playerId);
    const joinRequestId = await request(t, bears);
    await sent(t);

    vi.setSystemTime(NOW + HOUR);
    await as(t, "user_bear").mutation(api.joinRequests.accept, { joinRequestId });

    expect(await transitions(t)).toEqual([
      { event: "join_request_accepted", kind: "request", open_ms: HOUR },
      { event: "join_request_cancelled", kind: "invite", open_ms: HOUR },
    ]);
  });

  test("is cancelled when its Competition starts", async () => {
    const t = connected();
    const { competitionId, teamId } = await seed(t);
    await request(t, teamId);
    await sent(t);

    vi.setSystemTime(NOW + HOUR);
    await as(t, "user_manager").mutation(api.competitions.start, {
      competitionId,
      from: "registration",
    });

    expect(await transitions(t)).toEqual([
      { event: "join_request_cancelled", kind: "request", open_ms: HOUR },
    ]);
  });

  test("is cancelled when its User is deleted", async () => {
    const t = connected();
    const { teamId } = await seed(t);
    await request(t, teamId);
    await sent(t);

    vi.setSystemTime(NOW + HOUR);
    await t.mutation(internal.users.deleteFromClerk, { clerkUserId: "user_player" });

    expect(await transitions(t)).toEqual([
      { event: "join_request_cancelled", kind: "request", open_ms: HOUR },
    ]);
  });
});

test("a Team's creation says who may join it, and cancels its Captain's own JoinRequests", async () => {
  const t = connected();
  const { competitionId, teamId } = await seed(t);
  await request(t, teamId);
  await sent(t);

  const created = await as(t, "user_player").mutation(api.teams.create, {
    competitionId,
    name: "Night Owls",
    joinPolicy: "closed",
  });

  const events = await sent(t);
  expect(events.map(({ event }) => event).sort()).toEqual([
    "join_request_cancelled",
    "team_created",
  ]);
  const team = events.find(({ event }) => event === "team_created")!;
  expect(team.distinct_id).toBe("user_player");
  expect(team.properties).toMatchObject({
    team_id: created,
    join_policy: "closed",
    competition_id: competitionId,
    sample_rate: 1,
  });
  expect(JSON.stringify(events)).not.toContain("Night Owls");
});

describe("a TeamMember", () => {
  async function seedRoster(t: TestBackend) {
    const world = await seed(t);
    const memberId = await seedUser(t, "user_member");
    await seedMember(t, world.teamId, memberId);
    return { ...world, memberId };
  }

  const left = (team_id: Id<"teams">, cause: string) => ({
    event: "team_member_left",
    team_id,
    cause,
  });

  test("leaves", async () => {
    const t = connected();
    const { competitionId, teamId } = await seedRoster(t);

    await as(t, "user_member").mutation(api.teams.leave, { teamId });

    const events = await sent(t);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      event: "team_member_left",
      distinct_id: "user_member",
      properties: { team_id: teamId, cause: "left", competition_id: competitionId },
    });
  });

  test("is removed", async () => {
    const t = connected();
    const { teamId, memberId } = await seedRoster(t);

    await as(t, "user_captain").mutation(api.teams.removeMember, { teamId, userId: memberId });

    expect(await transitions(t)).toEqual([left(teamId, "removed")]);
  });

  test("loses a deleted Team, each one of them, and its JoinRequests are cancelled", async () => {
    const t = connected();
    const { teamId } = await seedRoster(t);
    await request(t, teamId);
    await sent(t);

    vi.setSystemTime(NOW + HOUR);
    await as(t, "user_manager").mutation(api.teams.softDelete, { teamId });

    expect(await transitions(t)).toEqual([
      { event: "join_request_cancelled", kind: "request", open_ms: HOUR },
      left(teamId, "team_deleted"),
      left(teamId, "team_deleted"),
    ]);
  });

  test("who was alone on the Team left it, although that deletes the Team", async () => {
    const t = connected();
    const { teamId } = await seed(t);

    await as(t, "user_captain").mutation(api.teams.leave, { teamId });

    expect(await transitions(t)).toEqual([left(teamId, "left")]);
  });

  test.each([
    ["a member", "user_member"],
    ["a Captain with a successor", "user_captain"],
  ])("ends with the deletion of %s", async (_who, clerkUserId) => {
    const t = connected();
    const { teamId } = await seedRoster(t);

    await t.mutation(internal.users.deleteFromClerk, { clerkUserId });

    expect(await transitions(t)).toEqual([left(teamId, "user_deleted")]);
  });

  test("ends with the deletion of a Captain alone on the Team", async () => {
    const t = connected();
    const { teamId } = await seed(t);

    await t.mutation(internal.users.deleteFromClerk, { clerkUserId: "user_captain" });

    expect(await transitions(t)).toEqual([left(teamId, "user_deleted")]);
  });
});

describe("a push token", () => {
  const register = (t: TestBackend, token: string) =>
    as(t, "user_player").mutation(api.notifications.registerPushToken, { token });
  const signOut = (t: TestBackend) =>
    as(t, "user_player").mutation(api.notifications.removePushToken, {});

  test("is registered once however often the app starts, and never sent", async () => {
    const t = connected();
    await seedUser(t, "user_player");

    await register(t, "ExponentPushToken[a]");
    await register(t, "ExponentPushToken[a]");

    const events = await sent(t);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      event: "push_token_registered",
      distinct_id: "user_player",
      properties: { sample_rate: 1 },
    });
    expect(JSON.stringify(events)).not.toContain("ExponentPushToken");
  });

  test("that replaces the User's other one leaves the net at one", async () => {
    const t = connected();
    await seedUser(t, "user_player");
    await register(t, "ExponentPushToken[a]");
    await sent(t);

    await register(t, "ExponentPushToken[b]");

    expect(await transitions(t)).toEqual([]);
  });

  test("that is empty is not stored, so not registered", async () => {
    const t = connected();
    await seedUser(t, "user_player");

    await register(t, "");

    expect(await transitions(t)).toEqual([]);
  });

  test("is removed by sign-out, once", async () => {
    const t = connected();
    await seedUser(t, "user_player");
    await register(t, "ExponentPushToken[a]");
    await sent(t);

    await signOut(t);
    await signOut(t);

    expect(await transitions(t)).toEqual([{ event: "push_token_removed" }]);
  });

  test("is removed when its User is deleted", async () => {
    const t = connected();
    await seedUser(t, "user_player");
    await register(t, "ExponentPushToken[a]");
    await sent(t);

    await t.mutation(internal.users.deleteFromClerk, { clerkUserId: "user_player" });

    expect(await transitions(t)).toEqual([{ event: "push_token_removed" }]);
  });
});

describe("the wide event", () => {
  /** The one line `call` printed, parsed. */
  async function wideEvent(call: () => Promise<unknown>) {
    const log = vi.mocked(console.log);
    log.mockClear();
    await call().catch(() => {});
    expect(log).toHaveBeenCalledTimes(1);
    return JSON.parse(log.mock.calls[0]![0] as string) as Record<string, unknown>;
  }

  test("of a Team's creation names the Team, not the JoinRequests it cancels", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seed(t);
    await request(t, teamId);
    let created: Id<"teams"> | undefined;

    const event = await wideEvent(async () => {
      created = await as(t, "user_player").mutation(api.teams.create, {
        competitionId,
        name: "Night Owls",
        joinPolicy: "closed",
      });
    });

    expect(event).toMatchObject({
      user_id: "user_player",
      competition_id: competitionId,
      team_id: created,
      join_policy: "closed",
    });
    expect(event).not.toHaveProperty("join_request_id");
  });

  test("of a member leaving carries their scope and roles", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seed(t);
    await seedMember(t, teamId, await seedUser(t, "user_member"));

    expect(
      await wideEvent(() => as(t, "user_member").mutation(api.teams.leave, { teamId })),
    ).toMatchObject({
      competition_id: competitionId,
      team_id: teamId,
      membership: "player",
      system_roles: [],
      cause: "left",
    });
  });

  test("of a refused leave still says whose Team it was", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seed(t);
    await seedMember(t, teamId, await seedUser(t, "user_member"));

    expect(
      await wideEvent(() => as(t, "user_captain").mutation(api.teams.leave, { teamId })),
    ).toMatchObject({
      refusal_code: "captainMustTransfer",
      competition_id: competitionId,
      team_id: teamId,
      membership: "captain",
    });
  });

  test("of a manager's Team deletion names the Team and why its members left", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);

    expect(
      await wideEvent(() => as(t, "user_manager").mutation(api.teams.softDelete, { teamId })),
    ).toMatchObject({ team_id: teamId, cause: "team_deleted", team_deleted: true });
  });

  test.each([
    ["accept", "accepted"],
    ["reject", "rejected"],
  ] as const)("of a User's %s carries the invite, its Team and their roles", async (action, to) => {
    const t = testConvex(modules);
    const { competitionId, playerId, teamId } = await seed(t);
    const joinRequestId = await invite(t, teamId, playerId);
    vi.setSystemTime(NOW + HOUR);

    expect(
      await wideEvent(() =>
        as(t, "user_player").mutation(api.joinRequests[action], { joinRequestId }),
      ),
    ).toMatchObject({
      join_request_id: joinRequestId,
      competition_id: competitionId,
      team_id: teamId,
      membership: "spectator",
      system_roles: [],
      kind: "invite",
      from: "pending",
      to,
      open_ms: HOUR,
    });
  });

  test("of a User's own cancel carries the same", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seed(t);
    const joinRequestId = await request(t, teamId);

    expect(
      await wideEvent(() =>
        as(t, "user_player").mutation(api.joinRequests.cancel, { joinRequestId }),
      ),
    ).toMatchObject({
      join_request_id: joinRequestId,
      competition_id: competitionId,
      team_id: teamId,
      membership: "spectator",
      kind: "request",
      from: "pending",
      to: "cancelled",
    });
  });

  test("of a Competition's start records the step, not the JoinRequests it cancels", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId } = await seed(t);
    await request(t, teamId);

    const event = await wideEvent(() =>
      as(t, "user_manager").mutation(api.competitions.start, {
        competitionId,
        from: "registration",
      }),
    );

    expect(event).toMatchObject({ from: "registration", to: "active" });
    expect(event).not.toHaveProperty("join_request_id");
  });

  test("of a JoinRequest's creation names the job that will expire it", async () => {
    const t = testConvex(modules);
    const { teamId } = await seed(t);

    const parent = await wideEvent(() => request(t, teamId));
    const expiry = await wideEvent(() => t.finishAllScheduledFunctions(vi.runAllTimers));

    expect(expiry).toMatchObject({ function: "joinRequests:expire", trigger: "scheduler" });
    expect(parent["scheduled_job_ids"]).toContain(expiry["scheduled_job_id"]);
  });
});
