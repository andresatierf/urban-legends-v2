import type {
  BackendEvents,
  BusinessFields,
  CallRecord,
  EventContext,
} from "@urban-legends/domain";
import type { Scheduler } from "convex/server";
import { v } from "convex/values";

import { components, internal } from "./_generated/api";
// oxlint-disable-next-line no-restricted-imports -- made with functions.ts's builder, `send` would emit a wide event, and so another send
import { internalAction } from "./_generated/server";

// How events leave Convex: a call schedules one `send` with everything it has to say, which hands each
// event to the PostHog component. A deployment without POSTHOG_PROJECT_TOKEN schedules nothing.

/** A product event's own properties. `competition_id` is taken from the call unless given here. */
type ProductProperties<Name extends keyof BackendEvents> = BackendEvents[Name] &
  Pick<EventContext, "competition_id">;

export type QueueProductEvent = <Name extends keyof BackendEvents>(
  name: Name,
  properties: ProductProperties<Name>,
) => void;

export type ProductEvent = { name: keyof BackendEvents; properties: object };

type Call = CallRecord & BusinessFields & { sample_rate: number };

const outgoing = v.object({
  event: v.string(),
  distinctId: v.string(),
  timestamp: v.number(),
  // JSON, because Convex refuses field names that start with `$`.
  properties: v.string(),
});

export const send = internalAction({
  args: { events: v.array(outgoing) },
  handler: async (ctx, { events }) => {
    await Promise.all(events.map((event) => ctx.runAction(components.posthog.lib.capture, event)));
  },
});

/**
 * The share of successful calls whose wide event is sent: POSTHOG_SUCCESS_SAMPLE_RATE, from 0 to 1.
 * Everything is sent when it is unset or not such a number.
 */
export function successSampleRate(): number {
  const rate = Number.parseFloat(process.env["POSTHOG_SUCCESS_SAMPLE_RATE"] ?? "");
  return rate >= 0 && rate <= 1 ? rate : 1;
}

/** Schedules the call's one send: its wide event, if `keep`, and every product event it queued. */
export async function ship(
  { scheduler }: { scheduler: Scheduler },
  { session_id, ...call }: Call,
  keep: boolean,
  productEvents: readonly ProductEvent[],
): Promise<void> {
  if (!process.env["POSTHOG_PROJECT_TOKEN"]?.trim()) return;
  if (!keep && productEvents.length === 0) return;

  const session = session_id !== undefined && { $session_id: session_id };
  const anonymous = { $process_person_profile: false };
  const outgoingEvent = (event: string, properties: object) => ({
    event,
    // Convex gives every mutation and action a request id; the fallback only satisfies its type.
    distinctId: call.user_id ?? call.request_id ?? "unknown",
    timestamp: call.timestamp,
    properties: JSON.stringify({ ...properties, ...session }),
  });
  const shared = {
    request_id: call.request_id,
    competition_id: call.competition_id,
    environment: call.environment,
    // Always the backend's, whose code made the transition. `platform` is the client that asked for it, so
    // funnels split by app; `backend` means that no client made the call.
    release: call.release,
    platform: call.platform ?? "backend",
    // Product events are never sampled.
    sample_rate: 1,
    // With nobody signed in, the distinct id is the request's, which is no person.
    ...(call.user_id === undefined && anonymous),
  };

  const events = [
    ...(keep ? [outgoingEvent("function_called", { ...call, ...anonymous })] : []),
    ...productEvents.map(({ name, properties }) =>
      outgoingEvent(name, { ...shared, ...properties }),
    ),
  ];
  try {
    await scheduler.runAfter(0, internal.posthog.send, { events });
  } catch (error) {
    // Telemetry never fails the call it describes, nor hides the error an action is throwing.
    console.warn("Events not sent to PostHog", error);
  }
}
