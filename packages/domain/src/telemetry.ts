import type { ClientEvents } from "./observability/events";

/** Sentry tags for one report: ids and enums only, never anything a User typed. */
type ExceptionContext = { tags?: Record<string, string> };

/**
 * What both apps report through: Sentry for errors, PostHog for events. Each app wraps its own SDKs in
 * one, and every member does nothing while its service has no key; screen tests pass a recording fake.
 */
export type Telemetry = {
  capture<Name extends keyof ClientEvents>(event: Name, properties: ClientEvents[Name]): void;
  /** The Sentry event's id, or undefined when Sentry did not get the error. */
  captureException(error: unknown, context?: ExceptionContext): string | undefined;
  /** PostHog's current session, or undefined when PostHog is not running. */
  sessionId(): string | undefined;
  identify(clerkUserId: string): void;
  /** Forgets the User on sign-out. */
  reset(): void;
};
