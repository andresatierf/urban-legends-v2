import type { Telemetry } from "@urban-legends/domain";

type Captured = {
  [Name in Parameters<Telemetry["capture"]>[0]]: {
    event: Name;
    properties: unknown;
    /** Whoever was identified when it was sent. */
    user: string | null;
  };
}[Parameters<Telemetry["capture"]>[0]];

/** The telemetry port with nothing behind it: records what would have left the app. */
export function recordingTelemetry() {
  const captured: Captured[] = [];
  const exceptions: {
    error: unknown;
    context: Parameters<Telemetry["captureException"]>[1];
    user: string | null;
  }[] = [];
  let session: string | undefined = "session-1";
  let user: string | null = null;

  const telemetry: Telemetry = {
    capture: (event, properties) => void captured.push({ event, properties, user } as Captured),
    captureException: (error, context) =>
      `sentry-event-${exceptions.push({ error, context, user })}`,
    sessionId: () => session,
    identify: (clerkUserId) => void (user = clerkUserId),
    reset: () => void (user = null),
  };

  return {
    telemetry,
    captured,
    exceptions,
    currentUser: () => user,
    /** PostHog moves to a new session, or with `undefined` has none. */
    setSession: (next: string | undefined) => void (session = next),
  };
}
