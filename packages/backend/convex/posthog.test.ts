import { type FunctionReference, httpRouter, makeFunctionReference } from "convex/server";
import { v } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { connectPosthog, sentEvents } from "../testing/posthog";
import { internal } from "./_generated/api";
import { action, httpAction, internalMutation, mutation } from "./functions";
import { refuse } from "./refusals";
import { requireUser } from "./users";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

const NOW = Date.UTC(2026, 0, 5, 12);
const EU = "https://eu.i.posthog.com/";

const ending = { end: v.union(v.literal("return"), v.literal("refuse"), v.literal("throw")) };
function finish(end: "return" | "refuse" | "throw") {
  if (end === "refuse") refuse("forbidden");
  if (end === "throw") throw new TypeError("broken");
}

// Functions of this file's own, so that what is sent does not depend on any one module.
const probe = {
  write: mutation({ args: ending, handler: (_ctx, { end }) => finish(end) }),
  run: action({ args: ending, handler: (_ctx, { end }) => finish(end) }),
  slow: action({
    args: {},
    handler: () => {
      vi.advanceTimersByTime(2001);
    },
  }),
  tick: internalMutation({ args: {}, handler: () => {} }),
  later: mutation({
    args: {},
    handler: (ctx) => ctx.scheduler.runAfter(0, tick, {}),
  }),
  signedIn: mutation({
    args: {},
    handler: async (ctx) => {
      await requireUser(ctx);
    },
  }),
  withdraw: mutation({
    args: ending,
    handler: async (ctx, { end }) => {
      await requireUser(ctx);
      ctx.event.queue("entry_withdrawn", { entry_id: "entry_1" });
      ctx.event.queue("push_token_removed", {});
      ctx.event.set({ competition_id: "competition_1" });
      finish(end);
    },
  }),
  expire: mutation({
    args: {},
    handler: (ctx) => ctx.event.queue("join_request_expired", { kind: "invite", open_ms: 5 }),
  }),
};
const tick = makeFunctionReference<"mutation">("probe:tick") as unknown as FunctionReference<
  "mutation",
  "internal"
>;
const later = makeFunctionReference<"mutation">("probe:later");
const write = makeFunctionReference<"mutation">("probe:write");
const run = makeFunctionReference<"action">("probe:run");
const slow = makeFunctionReference<"action">("probe:slow");
const signedIn = makeFunctionReference<"mutation">("probe:signedIn");
const withdraw = makeFunctionReference<"mutation">("probe:withdraw");
const expire = makeFunctionReference<"mutation">("probe:expire");

const http = httpRouter();
http.route({
  path: "/hook",
  method: "POST",
  handler: httpAction(async (ctx) => {
    await ctx.runMutation(tick, { _trigger: "http" });
    return new Response(null, { status: 503 });
  }),
});

const modules = {
  ...import.meta.glob("./**/*.*s"),
  "./probe.ts": async () => probe,
  "./http.ts": async () => ({ default: http }),
};

const fetchStub = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.spyOn(console, "log").mockImplementation(() => {});
  fetchStub.mockImplementation(async () => Response.json({ results: {} }));
  vi.stubGlobal("fetch", fetchStub);
});

afterEach(() => {
  fetchStub.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

function connected(): TestBackend {
  const t = testConvex(modules);
  connectPosthog(t);
  return t;
}

const scheduled = (t: TestBackend) =>
  t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect());

async function sent(t: TestBackend) {
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  return sentEvents(fetchStub.mock.calls);
}

async function seedAna(t: TestBackend) {
  await t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_ana",
      clerkUpdatedAt: NOW,
      updatedAt: NOW,
    }),
  );
  return t.withIdentity({ subject: "user_ana" });
}

test("a successful mutation sends its wide event to PostHog EU, once", async () => {
  const t = connected();

  await t.mutation(write, { end: "return" });
  expect(await scheduled(t)).toHaveLength(1);

  const events = await sent(t);
  expect(events).toEqual([
    expect.objectContaining({
      url: expect.stringMatching(`^${EU}`),
      event: "function_called",
      timestamp: new Date(NOW).toISOString(),
      options: { process_person_profile: false },
      properties: expect.objectContaining({
        function: "probe:write",
        outcome: "success",
        sample_rate: 1,
        $geoip_disable: true,
      }),
    }),
  ]);
  // The send itself is no wide event, and schedules nothing more.
  expect(await scheduled(t)).toHaveLength(1);
  expect(console.log).toHaveBeenCalledTimes(1);
});

test("without a key nothing is scheduled or sent", async () => {
  const t = testConvex(modules);

  await t.mutation(write, { end: "return" });
  await t.action(run, { end: "return" });

  expect(await scheduled(t)).toEqual([]);
  expect(fetchStub).not.toHaveBeenCalled();
});

describe("when PostHog is down", () => {
  test.each([
    ["answers 503", async () => new Response(null, { status: 503 })],
    ["cannot be reached", () => Promise.reject(new TypeError("fetch failed"))],
    ["never answers", () => new Promise<Response>(() => {})],
  ])("and %s, no caller notices and the retries end", async (_how, respond) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    fetchStub.mockImplementation(respond);
    const t = connected();

    expect(await t.mutation(write, { end: "return" })).toBeNull();
    expect(await t.action(run, { end: "return" })).toBeNull();
    await expect(t.action(run, { end: "throw" })).rejects.toThrow("broken");
    // The calls are answered before anything is sent.
    expect(fetchStub).not.toHaveBeenCalled();

    // Long past the SDK's last retry: each of the 3 events was tried 4 times at most.
    for (let step = 0; step < 60; step++) await vi.advanceTimersByTimeAsync(5000);
    const attempts = fetchStub.mock.calls.length;
    expect(attempts).toBeGreaterThanOrEqual(3);
    expect(attempts).toBeLessThanOrEqual(12);
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(fetchStub).toHaveBeenCalledTimes(attempts);
    // No send was scheduled again.
    expect(await scheduled(t)).toHaveLength(3);
  });
});

// The accepted free-plan gap: the rollback takes the send with it, and the client reports the failure.
test.each(["refuse", "throw"] as const)("a mutation that ends in %s sends nothing", async (end) => {
  const t = connected();
  const ana = await seedAna(t);

  await expect(ana.mutation(withdraw, { end })).rejects.toThrow();

  expect(await sent(t)).toEqual([]);
});

test.each([
  ["return", { outcome: "success" }],
  ["refuse", { outcome: "refused", refusal_code: "forbidden", refusal_kind: "auth" }],
  ["throw", { outcome: "error", error_type: "TypeError", error_message: "broken" }],
] as const)("an action that ends in %s sends its outcome", async (end, outcome) => {
  const t = connected();

  const call = t.action(run, { end });
  await (end === "return" ? call : expect(call).rejects.toThrow());

  expect(await sent(t)).toEqual([
    expect.objectContaining({
      event: "function_called",
      properties: expect.objectContaining({ function: "probe:run", duration_ms: 0, ...outcome }),
    }),
  ]);
});

describe("trigger", () => {
  test("a cron's call is sent as one", async () => {
    const t = connected();

    // As crons.ts registers it.
    await t.mutation(internal.evidence.sweepPendingUploads, { _trigger: "cron" });

    expect((await sent(t)).map(({ properties }) => properties)).toEqual([
      expect.objectContaining({ function: "evidence:sweepPendingUploads", trigger: "cron" }),
    ]);
  });

  test("a scheduled call is sent with its job, apart from the call that scheduled it", async () => {
    const t = connected();

    const jobId = await t.mutation(later, {});

    const events = await sent(t);
    expect(events.map(({ properties }) => properties)).toEqual([
      expect.objectContaining({ function: "probe:later", trigger: "client" }),
      expect.objectContaining({
        function: "probe:tick",
        trigger: "scheduler",
        scheduled_job_id: jobId,
      }),
    ]);
  });

  test("an HTTP action and the mutation it runs are both sent, a 5xx as an error", async () => {
    const t = connected();

    expect((await t.fetch("/hook", { method: "POST" })).status).toBe(503);

    const events = (await sent(t)).map(({ properties }) => properties);
    expect(events).toHaveLength(2);
    expect(events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          function: "POST /hook",
          trigger: "http",
          outcome: "error",
          http_status: 503,
        }),
        expect.objectContaining({ function: "probe:tick", trigger: "http", outcome: "success" }),
      ]),
    );
  });
});

describe("identity", () => {
  test("a signed-in caller is their Clerk id, and an anonymous call its request id", async () => {
    const t = connected();
    const ana = await seedAna(t);

    await ana.mutation(signedIn, {});
    await t.mutation(write, { end: "return" });

    const [byAna, anonymous] = await sent(t);
    expect(byAna!.distinct_id).toBe("user_ana");
    expect(anonymous!.distinct_id).toEqual(expect.any(String));
    expect(anonymous!.distinct_id).toBe(anonymous!.properties["request_id"]);
  });

  test("the client's session is `$session_id`, and is left off when there is none", async () => {
    const t = connected();
    const client = { platform: "web", release: "0123456789ab" };

    await t.mutation(write, { end: "return", _client: { ...client, session_id: "session_1" } });
    await t.mutation(write, { end: "return", _client: client });

    const [inSession, without] = await sent(t);
    expect(inSession!.session_id).toBe("session_1");
    expect(inSession!.properties).toMatchObject({
      platform: "web",
      client_release: "0123456789ab",
    });
    expect(without).not.toHaveProperty("session_id");
  });
});

describe("sampling", () => {
  beforeEach(() => {
    vi.stubEnv("POSTHOG_SUCCESS_SAMPLE_RATE", "0.25");
  });

  const roll = (value: number) => vi.spyOn(Math, "random").mockReturnValue(value);

  test("a success is kept at the configured rate, and says so", async () => {
    const t = connected();

    roll(0.24);
    await t.mutation(write, { end: "return" });
    roll(0.25);
    await t.mutation(write, { end: "return" });
    await t.action(run, { end: "return" });

    const events = await sent(t);
    expect(events).toHaveLength(1);
    expect(events[0]!.properties).toMatchObject({ function: "probe:write", sample_rate: 0.25 });
  });

  test("failed and slow actions are always kept", async () => {
    const t = connected();
    roll(0.99);

    await expect(t.action(run, { end: "refuse" })).rejects.toThrow();
    await expect(t.action(run, { end: "throw" })).rejects.toThrow();
    await t.action(slow, {});

    const kept = (await sent(t)).map(({ properties }) => [
      properties["outcome"],
      properties["sample_rate"],
    ]);
    expect(kept).toEqual([
      ["refused", 1],
      ["error", 1],
      ["success", 1],
    ]);
  });

  test("product events are sent although their call's wide event is dropped", async () => {
    const t = connected();
    const ana = await seedAna(t);
    roll(0.99);

    await ana.mutation(withdraw, { end: "return" });

    const events = await sent(t);
    expect(events.map(({ event }) => event)).toEqual(["entry_withdrawn", "push_token_removed"]);
    expect(events.map(({ properties }) => properties["sample_rate"])).toEqual([1, 1]);
  });

  test.each(["", "lots", "1.5", "-1"])("a rate of %j keeps every success", async (rate) => {
    vi.stubEnv("POSTHOG_SUCCESS_SAMPLE_RATE", rate);
    const t = connected();
    roll(0.99);

    await t.mutation(write, { end: "return" });

    expect(await sent(t)).toEqual([
      expect.objectContaining({ properties: expect.objectContaining({ sample_rate: 1 }) }),
    ]);
  });
});

describe("product events", () => {
  test("go in the wide event's one send, joined to it by request, session and caller", async () => {
    const t = connected();
    const ana = await seedAna(t);

    await ana.mutation(withdraw, {
      end: "return",
      _client: { session_id: "session_1", platform: "ios", release: "0123456789ab" },
    });
    expect(await scheduled(t)).toHaveLength(1);

    const events = await sent(t);
    expect(events.map(({ event }) => event).sort()).toEqual([
      "entry_withdrawn",
      "function_called",
      "push_token_removed",
    ]);
    const wide = events.find(({ event }) => event === "function_called")!;
    const withdrawn = events.find(({ event }) => event === "entry_withdrawn")!;
    expect(withdrawn).toMatchObject({
      distinct_id: "user_ana",
      timestamp: new Date(NOW).toISOString(),
      session_id: "session_1",
      properties: {
        entry_id: "entry_1",
        // Set by the handler after it queued the event.
        competition_id: "competition_1",
        request_id: wide.properties["request_id"],
        platform: "ios",
        environment: "dev",
        release: "local",
      },
    });
    expect(withdrawn.properties["request_id"]).toEqual(expect.any(String));
    // The wide event's own fields stay on the wide event.
    expect(withdrawn.properties).not.toHaveProperty("outcome");
    expect(withdrawn.options).not.toHaveProperty("process_person_profile");
    expect(wide.session_id).toBe("session_1");
  });

  test("a transition nobody is signed in for creates no person", async () => {
    const t = connected();

    await t.mutation(expire, {});

    const expired = (await sent(t)).find(({ event }) => event === "join_request_expired")!;
    expect(expired.distinct_id).toBe(expired.properties["request_id"]);
    expect(expired.properties["platform"]).toBe("backend");
    expect(expired.options.process_person_profile).toBe(false);
    expect(expired).not.toHaveProperty("session_id");
  });
});
