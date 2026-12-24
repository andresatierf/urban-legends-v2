import { makeFunctionReference } from "convex/server";
import { v } from "convex/values";
import { afterEach, beforeEach, expect, type MockInstance, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { internalAction, mutation } from "./functions";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

// What the builders promise any function, on functions of this file's own: the real modules' events
// are asserted where those functions are tested (entries.test.ts).
const probe = {
  echo: mutation({ args: { name: v.string() }, handler: async (_ctx, args) => args }),
  annotate: mutation({
    args: {},
    handler: async (ctx) => {
      ctx.event.set({ entry_id: "entry_1", outcome: "approved" });
      ctx.event.set({ roster_size: 3 });
      throw new Error('Document does not match the schema: Path: .name\nValue: "Ana Silva"');
    },
  }),
  slow: internalAction({
    args: {},
    handler: async () => {
      vi.advanceTimersByTime(2500);
    },
  }),
};

const modules = { ...import.meta.glob("./**/*.*s"), "./probe.ts": async () => probe };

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
