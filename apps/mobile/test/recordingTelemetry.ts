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

/** The `_client` a call carries in a screen test: this port's session, and an unreleased iOS build. */
export const sentClient = { platform: "ios", release: "local", session_id: "session-1" };

/** The telemetry port with nothing behind it: records what would have left the app. */
export function recordingTelemetry() {
  const captured: Captured[] = [];
  const exceptions: {
    error: unknown;
    context: Parameters<MobileTelemetry["captureException"]>[1];
    user: string | null;
    competition: string | undefined;
  }[] = [];
  // The Competition each of `captured` was sent in, by index.
  const competitions: (string | undefined)[] = [];
  let session: string | undefined = "session-1";
  let user: string | null = null;
  let competition: string | undefined;

  const telemetry: MobileTelemetry = {
    capture(event, properties) {
      captured.push({ event, properties, user } as Captured);
      competitions.push(competition);
    },
    captureException: (error, context) =>
      `sentry-event-${exceptions.push({ error, context, user, competition })}`,
    sessionId: () => session,
    identify: (clerkUserId) => void (user = clerkUserId),
    reset() {
      user = null;
      competition = undefined;
    },
    setCompetition: (competitionId) => void (competition = competitionId),
  };

  return {
    telemetry,
    captured,
    exceptions,
    currentUser: () => user,
    /** PostHog moves to a new session, or with `undefined` has none. */
    setSession: (next: string | undefined) => void (session = next),
    currentCompetition: () => competition,
    /** The events with these names, in order, with the User and Competition each was sent in. */
    sent: (...names: (keyof ClientEvents)[]) =>
      captured
        .map((sent, index) => ({ ...sent, competition: competitions[index] }))
        .filter(({ event }) => names.includes(event)),
  };
}
