import type { ClientEvents, Telemetry } from "@urban-legends/domain";

/** The telemetry port with nothing behind it: keeps what each call would have sent, and as whom. */
export function recordingTelemetry() {
  const sent = {
    events: [] as { user: string | undefined; name: keyof ClientEvents; properties: object }[],
    errors: [] as {
      user: string | undefined;
      error: unknown;
      context: Parameters<Telemetry["captureException"]>[1];
    }[],
  };
  let user: string | undefined;
  let session: string | undefined = "session_web";

  const port: Telemetry = {
    capture(name, properties) {
      sent.events.push({ user, name, properties });
    },
    captureException(error, context) {
      sent.errors.push({ user, error, context });
      return `event_${sent.errors.length}`;
    },
    sessionId: () => session,
    identify(clerkUserId) {
      user = clerkUserId;
    },
    reset() {
      user = undefined;
    },
  };
  return {
    ...sent,
    port,
    user: () => user,
    /** PostHog moves to a new session, or with `undefined` has none. */
    setSession(next: string | undefined) {
      session = next;
    },
  };
}

/** The `_client` a call carries in a screen test: this port's session, and an unreleased web build. */
export const sentClient = { platform: "web", release: "local", session_id: "session_web" };
