import * as Sentry from "@sentry/react";
import {
  type BuildInfo,
  filterSentryEvent,
  refusalCode,
  type Telemetry,
} from "@urban-legends/domain";
// The build without autocapture, session replay, surveys or a loader for remote scripts.
import { type CaptureResult, posthog } from "posthog-js/dist/module.slim.no-external";

type Options = BuildInfo & {
  // Each service stays off without its key.
  sentryDsn: string | undefined;
  posthogKey: string | undefined;
  /** The Competition on screen, if any. */
  competitionId: () => string | undefined;
};

/**
 * Production's telemetry: Sentry EU and PostHog EU, both told the Clerk user id and nothing else about
 * the person. Create one per page: the SDKs are page-wide.
 */
export function createWebTelemetry(options: Options): Telemetry {
  // The build prerenders the shell on a server, which reports nothing.
  const inBrowser = typeof window !== "undefined";
  const dsn = inBrowser ? options.sentryDsn : undefined;
  const key = inBrowser ? options.posthogKey : undefined;
  let userId: string | undefined;

  const telemetry: Telemetry = {
    capture(event, properties) {
      if (!key || userId === undefined) return;
      const { environment, release } = options;
      const context = { environment, platform: "web", release, ...competitionOf(options) };
      posthog.capture(event, { ...context, ...properties });
    },
    captureException(error, context) {
      // Sentry hands out an id even for what `beforeSend` then drops.
      if (!dsn || refusalCode(error) !== undefined) return undefined;
      return Sentry.captureException(error, context);
    },
    sessionId() {
      if (!key || userId === undefined) return undefined;
      return posthog.get_session_id() || undefined;
    },
    identify(clerkUserId) {
      if (clerkUserId === userId) return;
      if (dsn) Sentry.setUser({ id: clerkUserId });
      if (key) startPostHog(key, clerkUserId);
      userId = clerkUserId;
    },
    reset() {
      if (userId === undefined) return;
      userId = undefined;
      if (dsn) Sentry.setUser(null);
      if (key) posthog.reset(true);
    },
  };

  if (dsn) startSentry(dsn, options, () => telemetry.sessionId());
  return telemetry;
}

function competitionOf({ competitionId }: Options) {
  const id = competitionId();
  return id === undefined ? {} : { competition_id: id };
}

function startSentry(dsn: string, options: Options, sessionId: () => string | undefined) {
  const { environment, release } = options;
  Sentry.init({
    // An EU project's DSN carries its region: `….ingest.de.sentry.io`.
    dsn,
    environment,
    release,
    initialScope: { tags: { platform: "web" } },
    // Sentry 11's `sendDefaultPii: false`. What is left out here is collected, so every category is
    // named, and one a later version adds fails the typecheck.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: { request: { allow: ["User-Agent"] }, response: false },
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
      frameContextLines: 5,
    } satisfies Sentry.ExhaustiveDataCollection,
    // A click breadcrumb quotes the element's label, which can name a Player or a Team.
    integrations: [Sentry.breadcrumbsIntegration({ dom: false })],
    beforeSend: (event, hint) =>
      filterSentryEvent({ ...event, tags: { ...competitionOf(options), ...event.tags } }, hint, {
        environment,
        sessionId: sessionId(),
      }),
  });
}

// PostHog starts at the first sign-in, already as that User: nobody is ever anonymous, so there is
// nothing to send before it and no anonymous person to merge.
function startPostHog(key: string, clerkUserId: string) {
  const bootstrap = { distinctID: clerkUserId, isIdentifiedID: true };
  if (posthog.__loaded) {
    posthog.reset({ resetDeviceID: true, bootstrap });
    return;
  }
  posthog.init(key, {
    api_host: "https://eu.i.posthog.com",
    ui_host: "https://eu.posthog.com",
    bootstrap,
    person_profiles: "identified_only",
    // Nothing stored on the device; a reload starts a new session.
    persistence: "memory",
    autocapture: false,
    // TelemetrySync sends page views.
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    advanced_disable_flags: true,
    save_referrer: false,
    save_campaign_params: false,
    before_send: withoutPageDetails,
  });
}

// What PostHog needs of its own `$` properties to place an event in a session and on a person.
const KEPT = new Set([
  "$session_id",
  "$window_id",
  "$device_id",
  "$user_id",
  "$is_identified",
  "$process_person_profile",
  "$insert_id",
  "$time",
  "$lib",
  "$lib_version",
]);

/**
 * PostHog's `before_send`: our properties and `KEPT`. The rest describes the page (URLs, paths, query
 * strings, referrer, title) or the browser, which PostHog would also copy onto the person's profile.
 */
function withoutPageDetails(event: CaptureResult | null): CaptureResult | null {
  if (event === null) return null;
  const { uuid, timestamp } = event;
  const properties = Object.fromEntries(
    Object.entries(event.properties).filter(
      ([name]) => name !== "title" && (!name.startsWith("$") || KEPT.has(name)),
    ),
  );
  return {
    uuid,
    event: event.event,
    ...(timestamp && { timestamp }),
    properties: { ...properties, $geoip_disable: true },
  };
}
