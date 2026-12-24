import { refusalCode, refusalKind } from "../refusals";
import type { Telemetry } from "../telemetry";
import type { ClientPlatform } from "./events";

// Every mutation and action either app calls goes through here, below each app's own `useMutation` and
// `useAction`. It is the only witness of a call Convex turns down before the handler runs (invalid
// arguments, say), and of a refused mutation once its writes, and any event it sent, roll back.

/** The app making the calls. */
type Client = { telemetry: Telemetry; platform: ClientPlatform; release: string };

// The backend's builders accept `_client` on every function (packages/backend/convex/functions.ts), so
// it shows up in the generated argument types; only this module fills it in.
type OwnArgs<Args> = Omit<Args, "_client">;

/** A call without `_client`; its arguments are optional when none is required. */
export type ObservedCall<Args, Result> = (
  ...args: Record<never, never> extends OwnArgs<Args>
    ? [args?: OwnArgs<Args>]
    : [args: OwnArgs<Args>]
) => Promise<Result>;

/**
 * Wraps `send`, which calls the Convex function at `path` (such as `entries:create`). Each call tells
 * the backend which session, platform and release it comes from. A failed one is reported, as
 * `function_failed` and, unless it is a Refusal the apps know, to Sentry; then it is rethrown. Telemetry
 * that throws changes neither the call nor its error.
 */
export function observedCall<Args, Result>(
  path: string,
  send: (args: Args) => Promise<Result>,
  { telemetry, platform, release }: Client,
): ObservedCall<Args, Result> {
  return async (...[args]) => {
    // Read on every call: PostHog starts a new session after a while idle, and has none before it starts.
    const sessionId = attempt(() => telemetry.sessionId());
    const session = sessionId ? { session_id: sessionId } : {};
    try {
      return await send({ ...args, _client: { ...session, platform, release } } as Args);
    } catch (error) {
      attempt(() => reportFailure(telemetry, error, { function: path, ...session }));
      throw error;
    }
  };
}

// Undefined when `report` throws: the User's call matters more than what is said about it.
function attempt<T>(report: () => T): T | undefined {
  try {
    return report();
  } catch {
    return undefined;
  }
}

function reportFailure(
  telemetry: Telemetry,
  error: unknown,
  call: { function: string; session_id?: string },
) {
  const code = refusalCode(error);
  if (code !== undefined) {
    telemetry.capture("function_failed", {
      ...call,
      outcome: "refused",
      refusal_code: code,
      refusal_kind: refusalKind(code),
    });
    return;
  }
  // The tag covers failures whose message does not name the function, such as one Convex's own client
  // threw; the Sentry filter reads it from a server error's message.
  const eventId = attempt(() =>
    telemetry.captureException(error, { tags: { convex_function: call.function } }),
  );
  telemetry.capture("function_failed", {
    ...call,
    ...(eventId !== undefined && { sentry_event_id: eventId }),
    outcome: "error",
    error_type: error instanceof Error ? error.name : "Error",
  });
}
