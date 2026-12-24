import { httpRouter, makeFunctionReference } from "convex/server";
import { v } from "convex/values";
import { afterEach, beforeEach, expect, type MockInstance, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { httpAction, internalAction, internalMutation, mutation } from "./functions";
import { refuse } from "./refusals";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

// What the builders promise any function, on functions of this file's own: the real modules' events
// are asserted where those functions are tested (entries.test.ts).
const probe = {
  echo: mutation({ args: { name: v.string() }, handler: async (_ctx, args) => args }),
  internalEcho: internalMutation({
    args: { name: v.string() },
    handler: async (_ctx, args) => args,
  }),
  annotate: mutation({
    args: {},
    handler: async (ctx) => {
      ctx.event.set({ entry_id: "entry_1", outcome: "approved" });
      ctx.event.set({ roster_size: 3 });
      throw new Error('Document does not match the schema: Path: .name\nValue: "Ana Silva"');
    },
  }),
  schedule: mutation({
    args: {},
    handler: async (ctx) => {
      const slow = makeFunctionReference<"action">("probe:slow");
      return [
        await ctx.scheduler.runAfter(0, slow, {}),
        await ctx.scheduler.runAt(Date.now() + 1000, slow, {}),
      ];
    },
  }),
  slow: internalAction({
    args: {},
    handler: async () => {
      vi.advanceTimersByTime(2500);
    },
  }),
};

const http = httpRouter();
const route = (path: string, handler: () => Response) =>
  http.route({ path, method: "GET", handler: httpAction(async () => handler()) });
route("/unavailable", () => new Response(null, { status: 503 }));
route("/rejected", () => new Response(null, { status: 400 }));
route("/throws", () => {
  throw new Error("boom");
});
route("/refuses", () => refuse("notFound"));

const modules = {
  ...import.meta.glob("./**/*.*s"),
  "./probe.ts": async () => probe,
  "./http.ts": async () => ({ default: http }),
};

let log: MockInstance<typeof console.log>;

beforeEach(() => {
  vi.useFakeTimers();
  log = vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  log.mockRestore();
  vi.useRealTimers();
});

const printed = () => log.mock.calls.map(([line]) => JSON.parse(line as string));

test("the handler never sees the client's context", async () => {
  const args = await testConvex(modules).mutation(makeFunctionReference<"mutation">("probe:echo"), {
    name: "Night Owls",
    _client: { platform: "ios", release: "0123456789ab" },
  });

  expect(args).toEqual({ name: "Night Owls" });
  expect(printed()).toEqual([
    expect.objectContaining({ platform: "ios", client_release: "0123456789ab" }),
  ]);
  expect(printed()[0]).not.toHaveProperty("session_id");
});

test("a failed handler's fields are kept, cannot replace the outcome, and leave submitted values out", async () => {
  await expect(
    testConvex(modules).mutation(makeFunctionReference<"mutation">("probe:annotate"), {}),
  ).rejects.toThrow("Document does not match the schema");

  expect(printed()).toEqual([
    expect.objectContaining({
      entry_id: "entry_1",
      roster_size: 3,
      outcome: "error",
      error_type: "Error",
      error_message: "Document does not match the schema: Path: .name",
    }),
  ]);
});

test("an action is timed", async () => {
  await testConvex(modules).action(makeFunctionReference<"action">("probe:slow"), {});

  expect(printed()).toEqual([
    expect.objectContaining({ function: "probe:slow", function_type: "action", duration_ms: 2500 }),
  ]);
});

test("a scheduled call names its job", async () => {
  const t = testConvex(modules);
  const jobId = await t.run((ctx) =>
    ctx.scheduler.runAfter(0, makeFunctionReference<"action">("probe:slow"), {}),
  );
  await t.finishAllScheduledFunctions(vi.runAllTimers);

  expect(printed()).toEqual([
    expect.objectContaining({ trigger: "scheduler", scheduled_job_id: jobId }),
  ]);
});

test("a call names the jobs it schedules, as each of them names itself", async () => {
  const t = testConvex(modules);
  const jobIds = await t.mutation(makeFunctionReference<"mutation">("probe:schedule"), {});
  await t.finishAllScheduledFunctions(vi.runAllTimers);

  const [parent, ...jobs] = printed();
  expect(parent).toMatchObject({ function: "probe:schedule", scheduled_job_ids: jobIds });
  expect(jobs.map((job) => job.scheduled_job_id)).toEqual(jobIds);
});

test("a client cannot claim a trigger", async () => {
  await expect(
    testConvex(modules).mutation(makeFunctionReference<"mutation">("probe:echo"), {
      name: "Night Owls",
      _trigger: "cron",
    }),
  ).rejects.toThrow("_trigger");
});

test("an internal function's handler never sees the trigger it was given", async () => {
  const args = await testConvex(modules).mutation(
    makeFunctionReference<"mutation">("probe:internalEcho"),
    { name: "Night Owls", _trigger: "cron" },
  );

  expect(args).toEqual({ name: "Night Owls" });
  expect(printed()).toEqual([expect.objectContaining({ trigger: "cron" })]);
});

test("an HTTP action that answers a 5xx is an error, and one that answers a 4xx is not", async () => {
  const t = testConvex(modules);
  await t.fetch("/unavailable");
  await t.fetch("/rejected");

  expect(printed()).toEqual([
    expect.objectContaining({ outcome: "error", error_type: "HttpError", http_status: 503 }),
    expect.objectContaining({ outcome: "success", http_status: 400 }),
  ]);
});

test("an HTTP action that throws is an error, even when it throws a Refusal", async () => {
  const t = testConvex(modules);
  await expect(t.fetch("/throws")).rejects.toThrow("boom");
  await expect(t.fetch("/refuses")).rejects.toThrow();

  expect(printed()).toEqual([
    expect.objectContaining({ function: "GET /throws", outcome: "error", error_message: "boom" }),
    expect.objectContaining({ outcome: "error", error_type: "Refusal", error_message: "notFound" }),
  ]);
});
