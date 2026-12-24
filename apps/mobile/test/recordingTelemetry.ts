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
  const exceptions: { error: unknown; user: string | null }[] = [];
  let user: string | null = null;

  const telemetry: Telemetry = {
    capture: (event, properties) => void captured.push({ event, properties, user } as Captured),
    captureException: (error) => `sentry-event-${exceptions.push({ error, user })}`,
    sessionId: () => "session-1",
    identify: (clerkUserId) => void (user = clerkUserId),
    reset: () => void (user = null),
  };

  return {
    telemetry,
    captured,
    exceptions,
    currentUser: () => user,
  };
}
