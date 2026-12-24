import * as Sentry from "@sentry/react-native";
import {
  attempt,
  type EventContext,
  filterSentryEvent,
  refusalCode,
  sentToPostHog,
  type Telemetry,
  unthrowing,
} from "@urban-legends/domain";
import { PostHog, type PostHogOptions } from "posthog-react-native";
import { mobileBuildInfo, mobilePlatform } from "../buildInfo";

const { release, environment, buildNumber, appVersion } = mobileBuildInfo;
const platform = mobilePlatform();

/** The apps' shared port, plus the Competition: web reads it from the URL, mobile has to be told. */
export type MobileTelemetry = Telemetry & {
  /**
   * The selected Competition, which every event and error from here on names; undefined for none, as it is
   * again after `reset`.
   */
  setCompetition(competitionId: string | undefined): void;
};

/**
 * Production's telemetry: Sentry EU for errors, PostHog EU for events. Each starts only when its key is
 * set, read by static `process.env.EXPO_PUBLIC_*` access: Expo inlines only that exact form.
 */
export function createTelemetry(): MobileTelemetry {
  const posthog = attempt(() => startPostHog(process.env.EXPO_PUBLIC_POSTHOG_KEY));
  let signedIn = false;
  // PostHog answers "" until it has read its storage.
  const sessionId = () => (signedIn && posthog?.getSessionId()) || undefined;
  const sentry = attempt(() => startSentry(process.env.EXPO_PUBLIC_SENTRY_DSN, sessionId));
  let context: EventContext = { environment, platform, release };

  // The scope is copied to the native SDKs, so a native crash has its tags, but `beforeSend` never sees one.
  // Neither side can remove a tag, and null reaches a native scope as the text "null", so no value is "".
  const setTag = (name: string, value: string | undefined) => sentry?.setTag(name, value ?? "");

  // PostHog moves to a new session after a while idle, and says so to nobody: the tag is brought up to date
  // each time the app sends an event or makes a call.
  let taggedSession: string | undefined;
  const tagSession = () => {
    const id = sessionId();
    if (id !== taggedSession) setTag("posthog_session_id", id);
    taggedSession = id;
    return id;
  };

  const setCompetition = (competitionId: string | undefined) => {
    context = {
      environment,
      platform,
      release,
      ...(competitionId !== undefined && { competition_id: competitionId }),
    };
    setTag("competition_id", competitionId);
  };

  return unthrowing<MobileTelemetry>({
    capture(event, properties) {
      if (!signedIn) return;
      const sent = { ...context, ...properties };
      // `screen` also sets the `$screen_name` PostHog's own views read.
      if ("route" in sent) posthog?.screen(sent.route, sent).catch(() => {});
      else posthog?.capture(event, sent);
      tagSession();
    },
    // Sentry returns an id even for an event its filter drops, so a refusal is turned away here.
    captureException: (error, scope) =>
      refusalCode(error) === undefined ? sentry?.captureException(error, scope) : undefined,
    sessionId: tagSession,
    identify(clerkUserId) {
      signedIn = true;
      sentry?.setUser({ id: clerkUserId });
      posthog?.identify(clerkUserId);
      tagSession();
    },
    reset() {
      signedIn = false;
      sentry?.setUser(null);
      setCompetition(undefined);
      tagSession();
      posthog?.reset();
    },
    setCompetition,
  });
}

// Read by sentry-cocoa alone, to which React Native's `init` hands every option it does not know; its types
// leave this one out. iOS otherwise records each request itself, query and all, and a native crash would send
// an upload URL's token. sentry-android records requests only with its OkHttp integration, which is not
// installed: the Gradle plugin EAS builds use could add it, but Expo's config plugin turns that off.
// JavaScript's own request breadcrumbs, which pass `beforeBreadcrumb`, still reach both.
const NATIVE_OPTIONS = { enableNetworkBreadcrumbs: false };

function startSentry(dsn: string | undefined, sessionId: () => string | undefined) {
  if (!dsn) return undefined;
  Sentry.init({
    dsn,
    environment,
    release,
    dist: buildNumber ?? undefined,
    sendDefaultPii: false,
    ...NATIVE_OPTIONS,
    beforeSend: (event, hint) =>
      filterSentryEvent(
        {
          ...event,
          // A tag `setTag` emptied, which the native scope hands back as well.
          tags: Object.fromEntries(
            Object.entries(event.tags ?? {}).filter(([, value]) => value !== ""),
          ),
          // The native SDKs' own breadcrumbs join here, without passing `beforeBreadcrumb`.
          ...(event.breadcrumbs && { breadcrumbs: event.breadcrumbs.map(withoutUrlQuery) }),
        },
        hint,
        { environment, sessionId: sessionId() },
      ),
    // A native crash carries these breadcrumbs too but skips `beforeSend`, so console output and URL
    // queries stay out here as well.
    beforeBreadcrumb: (breadcrumb) =>
      environment === "prod" && breadcrumb.category === "console"
        ? null
        : withoutUrlQuery(breadcrumb),
  });
  Sentry.setTags({ platform, app_version: appVersion });
  return Sentry;
}

// Web's `urlQueryParams: false`, which Sentry 7 has no option for: an upload URL's query is its token.
// sentry-cocoa names the query and the fragment apart from the URL.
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

// What posthog-react-native needs besides what both apps keep.
const KEPT = ["$anon_distinct_id", "$screen_name", "$geoip_disable"] as const;

const withoutDeviceDetails: BeforeSend = (event) =>
  event && { ...event, properties: sentToPostHog(event.properties ?? {}, KEPT) };
