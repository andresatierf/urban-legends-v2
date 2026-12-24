import type { ClientEvents } from "@urban-legends/domain";
import type { MobileTelemetry } from "../src/telemetry/telemetry";

type Captured = {
  [Name in keyof ClientEvents]: {
    event: Name;
    properties: unknown;
    /** Whoever was identified when it was sent. */
    user: string | null;
  };
}[keyof ClientEvents];

/** The telemetry port with nothing behind it: records what would have left the app. */
export function recordingTelemetry() {
  const captured: Captured[] = [];
  const exceptions: { error: unknown; user: string | null }[] = [];
  // The Competition each of `captured` was sent in, by index.
  const competitions: (string | undefined)[] = [];
  let user: string | null = null;
  let competition: string | undefined;

  const telemetry: MobileTelemetry = {
    capture(event, properties) {
      captured.push({ event, properties, user } as Captured);
      competitions.push(competition);
    },
    captureException: (error) => `sentry-event-${exceptions.push({ error, user })}`,
    sessionId: () => "session-1",
    identify: (clerkUserId) => void (user = clerkUserId),
    reset: () => void (user = null),
    setCompetition: (competitionId) => void (competition = competitionId),
  };

  return {
    telemetry,
    captured,
    exceptions,
    currentUser: () => user,
    currentCompetition: () => competition,
    /** The events with these names, in order, with the User and Competition each was sent in. */
    sent: (...names: (keyof ClientEvents)[]) =>
      captured
        .map((sent, index) => ({ ...sent, competition: competitions[index] }))
        .filter(({ event }) => names.includes(event)),
  };
}
