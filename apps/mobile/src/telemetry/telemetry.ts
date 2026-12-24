import * as Sentry from "@sentry/react-native";
import {
  type EventContext,
  filterSentryEvent,
  refusalCode,
  type Telemetry,
} from "@urban-legends/domain";
import { PostHog, type PostHogOptions } from "posthog-react-native";
import { Platform } from "react-native";
import { mobileBuildInfo } from "../buildInfo";

const { release, environment, buildNumber, appVersion } = mobileBuildInfo;
const platform = Platform.OS as EventContext["platform"];

/** The apps' shared port, plus the Competition: web reads it from the URL, mobile has to be told. */
export type MobileTelemetry = Telemetry & {
  /** The selected Competition, which every event and error from here on names; undefined for none. */
  setCompetition(competitionId: string | undefined): void;
};

/**
 * Production's telemetry: Sentry EU for errors, PostHog EU for events. Each starts only when its key is
 * set, read by static `process.env.EXPO_PUBLIC_*` access: Expo inlines only that exact form.
 */
export function createTelemetry(): MobileTelemetry {
  const posthog = startPostHog(process.env.EXPO_PUBLIC_POSTHOG_KEY);
  let signedIn = false;
  // PostHog answers "" until it has read its storage.
  const sessionId = () => (signedIn && posthog?.getSessionId()) || undefined;
  const sentry = startSentry(process.env.EXPO_PUBLIC_SENTRY_DSN, sessionId);
  let context: EventContext = { environment, platform, release };

  return {
    capture(event, properties) {
      if (!signedIn) return;
      const sent = { ...context, ...properties };
      // `screen` also sets the `$screen_name` PostHog's own views read.
      if ("route" in sent) void posthog?.screen(sent.route, sent);
      else posthog?.capture(event, sent);
    },
    // Sentry returns an id even for an event its filter drops, so a refusal is turned away here.
    captureException: (error, scope) =>
      refusalCode(error) === undefined ? sentry?.captureException(error, scope) : undefined,
    sessionId,
    identify(clerkUserId) {
      signedIn = true;
      sentry?.setUser({ id: clerkUserId });
      posthog?.identify(clerkUserId);
    },
    reset() {
      signedIn = false;
      sentry?.setUser(null);
      posthog?.reset();
    },
    setCompetition(competitionId) {
      context = {
        environment,
        platform,
        release,
        ...(competitionId !== undefined && { competition_id: competitionId }),
      };
      // On the scope, so a native crash has it too. The native SDKs take null, but no undefined.
      sentry?.setTag("competition_id", competitionId ?? null);
    },
  };
}

function startSentry(dsn: string | undefined, sessionId: () => string | undefined) {
  if (!dsn) return undefined;
  Sentry.init({
    dsn,
    environment,
    release,
    dist: buildNumber ?? undefined,
    sendDefaultPii: false,
    beforeSend: (event, hint) =>
      filterSentryEvent(
        {
          ...event,
          // `setCompetition`'s null would be sent as an empty tag.
          tags: { ...event.tags, competition_id: event.tags?.competition_id ?? undefined },
          // The native SDKs' own breadcrumbs join here, without passing `beforeBreadcrumb`.
          ...(event.breadcrumbs && { breadcrumbs: event.breadcrumbs.map(withoutUrlQuery) }),
        },
        hint,
        { environment, sessionId: sessionId() },
      ),
    // A native crash carries the breadcrumbs but skips `beforeSend`, so console output and URL queries
    // stay out here too.
    beforeBreadcrumb: (breadcrumb) =>
      environment === "prod" && breadcrumb.category === "console"
        ? null
        : withoutUrlQuery(breadcrumb),
  });
  Sentry.setTags({ platform, app_version: appVersion });
  return Sentry;
}

// Web's `urlQueryParams: false`, which Sentry 7 has no option for: an upload URL's query is its token.
// iOS names the query and the fragment apart from the URL.
function withoutUrlQuery(breadcrumb: Sentry.Breadcrumb): Sentry.Breadcrumb {
  if (!breadcrumb.data) return breadcrumb;
  const { "http.query": _query, "http.fragment": _fragment, ...data } = breadcrumb.data;
  if (typeof data.url === "string") data.url = data.url.replace(/[?#].*$/s, "");
  return { ...breadcrumb, data };
}

function startPostHog(key: string | undefined) {
  if (!key) return undefined;
  return new PostHog(key, {
    host: "https://eu.i.posthog.com",
    // Only what `capture` is given: no autocapture of launches, errors or pushes, no flags or surveys.
    captureAppLifecycleEvents: false,
    errorTracking: { autocapture: false },
    capturePushNotificationSubscriptions: false,
    capturePushNotificationOpened: false,
    disableRemoteFeatureFlags: true,
    disableSurveys: true,
    setDefaultPersonProperties: false,
    disableGeoip: true,
    before_send: withoutDeviceDetails,
  });
}

type BeforeSend = Extract<PostHogOptions["before_send"], (event: never) => unknown>;

// What PostHog needs of its own `$` properties to place an event in a session and on a person.
const KEPT = new Set([
  "$session_id",
  "$anon_distinct_id",
  "$is_identified",
  "$process_person_profile",
  "$screen_name",
  "$geoip_disable",
  "$lib",
  "$lib_version",
]);

// Our properties and `KEPT`. The rest describes the device (OS, locale, time zone), which PostHog would
// also copy onto the person's profile.
const withoutDeviceDetails: BeforeSend = (event) =>
  event && {
    ...event,
    properties: Object.fromEntries(
      Object.entries(event.properties ?? {}).filter(
        ([name]) => !name.startsWith("$") || KEPT.has(name),
      ),
    ),
  };
