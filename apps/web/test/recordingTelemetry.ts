import type { ClientEvents, Telemetry } from "@urban-legends/domain";

/** The telemetry port with nothing behind it: keeps what each call would have sent, and as whom. */
export function recordingTelemetry() {
  const sent = {
    events: [] as { user: string | undefined; name: keyof ClientEvents; properties: object }[],
    errors: [] as { user: string | undefined; error: unknown }[],
  };
  let user: string | undefined;

  const port: Telemetry = {
    capture(name, properties) {
      sent.events.push({ user, name, properties });
    },
    captureException(error) {
      sent.errors.push({ user, error });
      return `event_${sent.errors.length}`;
    },
    sessionId: () => "session_web",
    identify(clerkUserId) {
      user = clerkUserId;
    },
    reset() {
      user = undefined;
    },
  };
  return { ...sent, port, user: () => user };
}
