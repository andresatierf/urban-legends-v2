import {
  type BusinessFields,
  type CallRecord,
  type CallResult,
  type CapBreach,
  type FunctionType,
  type Refusal,
  refusalCode,
  refusalKind,
  sampleCall,
} from "@urban-legends/domain";
import type { ActionBuilder, GenericActionCtx, MutationBuilder } from "convex/server";
import { v } from "convex/values";
import { customAction, customMutation } from "convex-helpers/server/customFunctions";

import {
  action as rawAction,
  type ActionCtx,
  httpAction as rawHttpAction,
  internalAction as rawInternalAction,
  internalMutation as rawInternalMutation,
  mutation as rawMutation,
  type MutationCtx,
  query,
} from "./_generated/server";
import { backendBuildInfo } from "./buildInfo";
import { type ProductEvent, type QueueProductEvent, ship, successSampleRate } from "./posthog";

// The builders every Convex function is made with, HTTP actions included. Each mutation and action emits
// one wide event, `function_called` in the domain's event catalogue, as a single structured console line.
// It prints from a `finally`, so a refused or failed mutation keeps its line although its writes roll
// back. The event then goes to PostHog (posthog.ts), sampled, unless a rollback would take the scheduled
// send with it: the client reports those. Queries rerun reactively and emit nothing.

type CallEvent = {
  /** Adds fields to the call's wide event. A later value replaces an earlier one. */
  set(fields: BusinessFields): void;
  /**
   * Adds to fields the call builds up row by row: a number is summed, and a string joins a list, so it
   * takes a plural name such as `entry_ids`.
   */
  add(fields: Record<string, number | string>): void;
  /**
   * Queues a product event, for the mutation that makes the transition. It is sent with the call's wide
   * event, never sampled, and only if the mutation succeeds. The call fills in what the events share.
   */
  queue: QueueProductEvent;
};

/** For helpers that emit: a mutation's `ctx` as the builders below hand it over. */
export type ObservedMutationCtx = MutationCtx & { event: CallEvent };

/** For helpers that queries call too: only a mutation's or an action's `ctx` has an `event`. */
export type MaybeEvent = { event?: CallEvent };

/**
 * The `ctx` for one row of many, in a loop over rows that each make their own transition. What it `set`s is
 * dropped, since the last row's `from` and `to` would pass for the whole call's. Product events and `add`
 * still count.
 */
export function oneOfMany<Ctx extends MaybeEvent>(ctx: Ctx): Ctx {
  return ctx.event === undefined ? ctx : { ...ctx, event: { ...ctx.event, set: () => {} } };
}

// What the shared client hook sends beside a call's own arguments (packages/domain, `FunctionCalled`).
const clientContext = v.object({
  session_id: v.optional(v.string()),
  platform: v.union(v.literal("web"), v.literal("ios"), v.literal("android")),
  release: v.string(),
});

// What only a cron or an HTTP action knows: Convex's request metadata does not set either apart from a
// client's call. Internal functions alone take it, so no client can claim it. The caller names itself:
// `{ _trigger: "cron" }` in crons.ts, `{ _trigger: "http" }` on what an HTTP action runs.
const callTrigger = v.optional(v.union(v.literal("cron"), v.literal("http")));

// ── The event ────────────────────────────────────────────────────────────────

type CallMeta = Pick<MutationCtx, "meta"> | Pick<GenericActionCtx<never>, "meta">;
type Called = { name: string; trigger?: typeof callTrigger.type };

// The function called, and what called it when that is stated.
async function calledFunction({ meta }: CallMeta, args: object): Promise<Called> {
  const { name } = await meta.getFunctionMetadata();
  return { name, trigger: (args as { _trigger?: Called["trigger"] })._trigger };
}

// An HTTP action has no name of its own, so it goes by its route: every path is registered exactly.
async function calledRoute(_ctx: CallMeta, request: object): Promise<Called> {
  const { method, url } = request as Request;
  return { name: `${method} ${new URL(url).pathname}`, trigger: "http" };
}

// What the event says of a call before its handler runs.
async function describeCall(
  { meta }: CallMeta,
  called: Promise<Called>,
  functionType: FunctionType,
  timestamp: number,
) {
  const [{ name, trigger }, { requestId, scheduledFunctionId }, deployment] = await Promise.all([
    called,
    meta.getRequestMetadata(),
    meta.getDeploymentMetadata(),
  ]);
  return {
    function: name,
    function_type: functionType,
    trigger: trigger ?? (scheduledFunctionId === null ? "client" : "scheduler"),
    request_id: requestId,
    ...(scheduledFunctionId !== null && { scheduled_job_id: scheduledFunctionId }),
    timestamp,
    deployment: deployment.name,
    ...backendBuildInfo(),
  } as const;
}

/** Which Cap a rule check came down to. Its member is another User, so they stay out of the event. */
export function capFields({ cap, windowStart }: CapBreach): BusinessFields {
  return {
    cap_key: `${cap.scope}_${cap.window}_${cap.counts}`,
    cap_max: cap.max,
    window_start: windowStart,
  };
}

function addFields(fields: BusinessFields, more: Record<string, number | string>) {
  for (const [key, value] of Object.entries(more)) {
    const held = fields[key];
    fields[key] =
      typeof value === "number"
        ? value + (typeof held === "number" ? held : 0)
        : [...(Array.isArray(held) ? held : []), value];
  }
}

// The payload a Refusal carries, flattened. Written out code by code, so nothing about a person slips in.
function refusalDetail(refusal: Refusal): BusinessFields {
  switch (refusal.code) {
    case "capReached":
      return capFields(refusal);
    case "invalidEvidenceCount":
      return { evidence_min: refusal.min, evidence_max: refusal.max };
    case "configurationConflict":
      return { current_version: refusal.currentVersion };
    case "invalidConfiguration":
      return { configuration_issues: refusal.issues.map(({ path, code }) => `${path}:${code}`) };
    default:
      return {};
  }
}

const ERROR_MESSAGE_MAX = 500;

function failure(error: unknown): CallResult & BusinessFields {
  const code = refusalCode(error);
  if (code !== undefined) {
    return {
      ...refusalDetail((error as { data: Refusal }).data),
      outcome: "refused",
      refusal_code: code,
      refusal_kind: refusalKind(code),
    };
  }
  const { name, message } = error instanceof Error ? error : new Error(String(error));
  return {
    outcome: "error",
    error_type: name,
    // The first line only: Convex's validation errors quote the rejected value, which a User may have
    // typed, on the lines after it.
    error_message: message.split("\n", 1)[0]!.slice(0, ERROR_MESSAGE_MAX),
  };
}

// What an HTTP action's response says of it. A 5xx is a failure even when returned; a 4xx blames the request.
function answer(response: unknown): CallResult & BusinessFields {
  const { status } = response as Response;
  return status >= 500
    ? { outcome: "error", error_type: "HttpError", error_message: `HTTP ${status}` }
    : { outcome: "success" };
}

// Nothing turns a Refusal an HTTP action lets out into an answer: Convex responds with a 500.
function httpFailure(error: unknown): CallResult & BusinessFields {
  const code = refusalCode(error);
  return code === undefined
    ? failure(error)
    : { outcome: "error", error_type: "Refusal", error_message: code };
}

// ── The builders ─────────────────────────────────────────────────────────────

type AnyCtx = MutationCtx | GenericActionCtx<never>;
type AnyHandler = (ctx: AnyCtx & { event: CallEvent }, args: object) => unknown;

// How a kind of call is named and its result read.
const functionCall = {
  called: calledFunction,
  returned: (_value: unknown): CallResult & BusinessFields => ({ outcome: "success" }),
  threw: failure,
};
const httpCall: typeof functionCall = { called: calledRoute, returned: answer, threw: httpFailure };

function observed(functionType: FunctionType, handler: AnyHandler, kind = functionCall) {
  return async (ctx: AnyCtx, args: object) => {
    const startedAt = Date.now();
    const call = await describeCall(ctx, kind.called(ctx, args), functionType, startedAt);
    const fields: BusinessFields = {};
    const productEvents: ProductEvent[] = [];
    const event: CallEvent = {
      set: (more) => Object.assign(fields, more),
      add: (more) => addFields(fields, more),
      queue: (name, properties) => productEvents.push({ name, properties }),
    };
    let result: CallResult & BusinessFields = { outcome: "success" };
    try {
      const value = await handler({ ...ctx, event }, args);
      result = kind.returned(value);
      return value;
    } catch (error) {
      result = kind.threw(error);
      throw error;
    } finally {
      const record: CallRecord & BusinessFields = {
        ...fields,
        ...call,
        // Time stands still inside a mutation.
        ...(functionType === "action" && { duration_ms: Date.now() - startedAt }),
        ...result,
      };
      const { keep, sample_rate } = sampleCall(
        {
          outcome: record.outcome,
          functionType,
          durationMs: record.duration_ms,
          successRate: successSampleRate(),
        },
        Math.random(),
      );
      const sampled = { ...record, sample_rate };
      console.log(JSON.stringify(sampled));
      if (functionType === "action" || result.outcome === "success") {
        await ship(ctx, sampled, keep, productEvents);
      }
    }
  };
}

// Wraps a raw builder, below convex-helpers, whose own hooks run only once a handler has succeeded.
function observing<
  Builder extends
    | MutationBuilder<any, "public" | "internal">
    | ActionBuilder<any, "public" | "internal">,
>(functionType: FunctionType, build: Builder): Builder {
  type Definition = { handler: AnyHandler };
  const rawBuild = build as unknown as (definition: Definition) => unknown;
  return ((definition: Definition) =>
    rawBuild({
      ...definition,
      handler: observed(functionType, definition.handler),
    })) as unknown as Builder;
}

// Puts `event` on the handler's `ctx`, and takes `_client` off its arguments onto the event.
const withEvent = {
  args: { _client: v.optional(clientContext) },
  input: async (ctx: object, { _client }: { _client?: typeof clientContext.type }) => {
    // `observed` put it there; the raw builders' types do not know it.
    const { event } = ctx as { event: CallEvent };
    if (_client !== undefined) {
      const { release, ...client } = _client;
      event.set({ ...client, client_release: release });
    }
    return { ctx: { event }, args: {} };
  },
};

const withInternalEvent = {
  args: { ...withEvent.args, _trigger: callTrigger },
  input: withEvent.input,
};

type HttpHandler = (ctx: ActionCtx & { event: CallEvent }, request: Request) => Promise<Response>;

export function httpAction(handler: HttpHandler) {
  const answered: HttpHandler = async (ctx, request) => {
    const response = await handler(ctx, request);
    ctx.event.set({ http_status: response.status });
    return response;
  };
  return rawHttpAction(
    observed("action", answered as unknown as AnyHandler, httpCall) as unknown as Parameters<
      typeof rawHttpAction
    >[0],
  );
}

export { query };
export const mutation = customMutation(observing("mutation", rawMutation), withEvent);
export const internalMutation = customMutation(
  observing("mutation", rawInternalMutation),
  withInternalEvent,
);
export const action = customAction(observing("action", rawAction), withEvent);
export const internalAction = customAction(
  observing("action", rawInternalAction),
  withInternalEvent,
);
