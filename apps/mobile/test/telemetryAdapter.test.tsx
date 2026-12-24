import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";
import { addBreadcrumb, type Breadcrumb } from "@sentry/react-native";
import { gunzipSync } from "node:zlib";
// Each test loads a fresh copy; loading it here first keeps the SDKs' slow first transform out of a test.
import type { MobileTelemetry } from "../src/telemetry/telemetry";
import "../src/telemetry/telemetry";

// The real Sentry and PostHog SDKs over a stubbed fetch: these assert on what would leave the device.

const SENTRY_DSN = "https://key@o1.ingest.de.sentry.io/1";
const POSTHOG_KEY = "phc_test";

type Request = { url: string; body: string };
type PostHogEvent = {
  event: string;
  distinct_id: string;
  session_id: string;
  properties: Record<string, unknown>;
};

const env = process.env;
const realFetch = globalThis.fetch;
let requests: Request[] = [];

beforeEach(() => {
  // Both SDKs keep timers running, which would hold Jest open. Their I/O needs the rest of the clock.
  jest.useFakeTimers({ doNotFake: ["setImmediate", "nextTick", "queueMicrotask", "Date"] });
  requests = [];
  globalThis.fetch = jest.fn(async (url: unknown, init?: { body?: unknown }) => {
    const { body = "" } = init ?? {};
    requests.push({
      url: String(url),
      body: textOf(body),
    });
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
});
afterEach(() => {
  jest.useRealTimers();
  process.env = env;
  globalThis.fetch = realFetch;
});

// PostHog compresses some bodies and not others; gzip starts with 1f 8b.
function textOf(body: unknown): string {
  if (typeof body === "string") return body;
  const bytes = Buffer.from(body as Uint8Array);
  return (bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : bytes).toString();
}

/** The app's telemetry in a build with these keys. */
function telemetryWith(keys: Record<string, string>, native?: object): MobileTelemetry {
  process.env = { ...env, ...keys };
  let telemetry: MobileTelemetry | undefined;
  jest.isolateModules(() => {
    jest.doMock("expo-application", () => ({
      nativeBuildVersion: "42",
      nativeApplicationVersion: "1.2.0",
    }));
    if (native) {
      const { NativeModules } = jest.requireActual<typeof import("react-native")>("react-native");
      NativeModules.RNSentry = native;
    }
    telemetry = jest
      .requireActual<typeof import("../src/telemetry/telemetry")>("../src/telemetry/telemetry")
      .createTelemetry();
  });
  return telemetry!;
}

/** Lets a minute of timers run, longer than PostHog's 30-second batches. */
async function aMinute() {
  for (let second = 0; second < 60; second++) {
    await jest.advanceTimersByTimeAsync(1_000);
    await new Promise((resolve) => setImmediate(resolve));
  }
}

const sentTo = (host: string) => requests.filter(({ url }) => new URL(url).host.endsWith(host));

// An envelope is lines of JSON: its header, then a header and a payload for each item.
const sentryEvents = () =>
  sentTo("ingest.de.sentry.io")
    .map(({ body }) => body.split("\n").map((line) => JSON.parse(line)))
    .filter(([, item]) => item.type === "event")
    .map(([, , event]) => event);

const postHogEvents = (): PostHogEvent[] =>
  sentTo("eu.i.posthog.com").flatMap(({ body }) => JSON.parse(body || "{}").batch ?? []);

test("without a DSN or a key nothing starts and nothing is sent", async () => {
  const telemetry = telemetryWith({});

  telemetry.identify("user_lia");
  telemetry.capture("$screen", { route: "/entries" });
  expect(telemetry.captureException(new Error("boom"))).toBeUndefined();
  expect(telemetry.sessionId()).toBeUndefined();
  telemetry.reset();

  await aMinute();
  expect(requests).toEqual([]);
});

test("an error goes to Sentry EU with the build, the User's id only and the shared filter applied", async () => {
  const telemetry = telemetryWith({ EXPO_PUBLIC_SENTRY_DSN: SENTRY_DSN });
  telemetry.identify("user_lia");

  const eventId = telemetry.captureException(
    new Error("[CONVEX M(entries:create)] [Request ID: 1f2e] Server Error"),
    { tags: { competition_id: "c1" } },
  );

  await aMinute();
  expect(sentryEvents()).toHaveLength(1);
  expect(sentryEvents()[0]).toMatchObject({
    event_id: eventId,
    environment: "dev",
    release: "local",
    dist: "42",
    user: { id: "user_lia" },
    tags: {
      app_version: "1.2.0",
      platform: "ios",
      competition_id: "c1",
      convex_function: "entries:create",
      request_id: "1f2e",
    },
    fingerprint: ["convex", "entries:create"],
  });
  expect(Object.keys(sentryEvents()[0].user)).toEqual(["id"]);
});

test("a request's breadcrumb leaves out its query string, where an upload URL keeps its token", async () => {
  const telemetry = telemetryWith({ EXPO_PUBLIC_SENTRY_DSN: SENTRY_DSN });
  const url = "https://x.convex.cloud/api/storage/upload";
  addBreadcrumb({
    category: "xhr",
    type: "http",
    // iOS's own breadcrumbs name the query and the fragment apart from the URL.
    data: { method: "POST", url: `${url}?token=secret`, "http.query": "token=secret" },
  });

  telemetry.captureException(new Error("boom"));

  await aMinute();
  const { breadcrumbs } = sentryEvents()[0] as { breadcrumbs: Breadcrumb[] };
  const [request] = breadcrumbs.filter(({ category }) => category === "xhr");
  expect(request?.data).toEqual({ method: "POST", url });
});

test("a refusal the app expects has no Sentry event, and sign-out drops the User from later ones", async () => {
  const telemetry = telemetryWith({ EXPO_PUBLIC_SENTRY_DSN: SENTRY_DSN });
  const { ConvexError } = jest.requireActual<typeof import("convex/values")>("convex/values");
  telemetry.identify("user_lia");

  expect(telemetry.captureException(new ConvexError({ code: "notFound" }))).toBeUndefined();
  telemetry.reset();
  telemetry.captureException(new Error("boom"));

  await aMinute();
  expect(sentryEvents()).toHaveLength(1);
  expect(sentryEvents()[0].exception.values[0].value).toBe("boom");
  expect(sentryEvents()[0].user?.id).toBeUndefined();
});

test("PostHog has no session until it has read its storage, then names one", async () => {
  const telemetry = telemetryWith({ EXPO_PUBLIC_POSTHOG_KEY: POSTHOG_KEY });
  telemetry.identify("user_lia");

  expect(telemetry.sessionId()).toBeUndefined();
  await aMinute();
  expect(telemetry.sessionId()).toMatch(/./);
});

test("a screen view goes to PostHog EU under the Clerk id, with the build and nothing autocaptured", async () => {
  const telemetry = telemetryWith({ EXPO_PUBLIC_POSTHOG_KEY: POSTHOG_KEY });

  // Nobody is signed in yet: nothing to send, and no session to name.
  telemetry.capture("$screen", { route: "/sign-in" });
  expect(telemetry.sessionId()).toBeUndefined();
  await aMinute();
  expect(postHogEvents()).toEqual([]);

  telemetry.identify("user_lia");
  telemetry.capture("$screen", { route: "/entries/[entryId]", entry_id: "e1" });

  await aMinute();

  const [identify, screen, ...rest] = postHogEvents();
  expect(rest).toEqual([]);
  expect(identify).toMatchObject({ event: "$identify", distinct_id: "user_lia" });
  expect(identify!.properties).not.toHaveProperty("$set");
  // PostHog copies what it knows of the device onto the person, whose profile stays empty.
  for (const { properties } of [identify!, screen!])
    for (const name of ["$locale", "$timezone", "$os_name", "$device_type", "$app_version"])
      expect(properties).not.toHaveProperty(name);
  expect(screen).toMatchObject({
    distinct_id: "user_lia",
    session_id: telemetry.sessionId(),
    properties: {
      route: "/entries/[entryId]",
      $screen_name: "/entries/[entryId]",
      entry_id: "e1",
      platform: "ios",
      environment: "dev",
      release: "local",
    },
  });
});

test("inside a Competition every event and error names it, and none once it is left", async () => {
  const telemetry = telemetryWith({
    EXPO_PUBLIC_POSTHOG_KEY: POSTHOG_KEY,
    EXPO_PUBLIC_SENTRY_DSN: SENTRY_DSN,
  });
  telemetry.identify("user_lia");
  telemetry.setCompetition("c1");

  telemetry.capture("$screen", { route: "/entries" });
  telemetry.capture("evidence_attached", { count: 2 });
  // A push's own Competition wins over the selected one.
  telemetry.capture("push_opened", { notification_kind: "entryApproved", competition_id: "c2" });
  telemetry.captureException(new Error("inside"));
  telemetry.setCompetition(undefined);
  telemetry.capture("evidence_attached", { count: 1 });
  telemetry.captureException(new Error("outside"));

  await aMinute();
  const events = postHogEvents().filter(({ event }) => event !== "$identify");
  const competitionsOf = (name: string) =>
    events.filter(({ event }) => event === name).map(({ properties }) => properties.competition_id);
  expect(competitionsOf("$screen")).toEqual(["c1"]);
  expect(competitionsOf("evidence_attached")).toEqual(["c1", undefined]);
  expect(competitionsOf("push_opened")).toEqual(["c2"]);
  expect(events.find(({ event }) => event === "evidence_attached")!.properties).toMatchObject({
    count: 2,
    platform: "ios",
    environment: "dev",
    release: "local",
  });
  const tagged = sentryEvents().map((event) => [
    event.exception.values[0].value,
    event.tags.competition_id,
  ]);
  expect(tagged).toEqual([
    ["inside", "c1"],
    ["outside", undefined],
  ]);
});

test("signing out leaves the Competition", async () => {
  const telemetry = telemetryWith({ EXPO_PUBLIC_SENTRY_DSN: SENTRY_DSN });
  telemetry.identify("user_lia");
  telemetry.setCompetition("c1");
  telemetry.reset();

  telemetry.captureException(new Error("signed out"));

  await aMinute();
  expect(sentryEvents()[0].tags).not.toHaveProperty("competition_id");
});

test("the native SDK records no requests, and its scope names the session and the Competition", async () => {
  // What React Native's own code hands iOS and Android; what they do with it needs a device.
  const tags: Record<string, unknown> = {};
  const initNativeSdk = jest.fn(async (_options: object) => true);
  const native = new Proxy(
    { initNativeSdk, setTag: (name: string, value: unknown) => void (tags[name] = value) },
    { get: (known, name) => Reflect.get(known, name) ?? (() => Promise.resolve(null)) },
  );
  const telemetry = telemetryWith(
    { EXPO_PUBLIC_SENTRY_DSN: SENTRY_DSN, EXPO_PUBLIC_POSTHOG_KEY: POSTHOG_KEY },
    native,
  );
  await aMinute();
  expect(initNativeSdk).toHaveBeenCalledWith(
    expect.objectContaining({ enableNetworkBreadcrumbs: false }),
  );

  telemetry.identify("user_lia");
  telemetry.setCompetition("c1");
  const session = telemetry.sessionId();
  expect(session).toMatch(/./);
  expect(tags).toMatchObject({ posthog_session_id: session, competition_id: "c1" });

  telemetry.reset();
  expect(tags).toMatchObject({ posthog_session_id: "", competition_id: "" });
  await aMinute();
});

test("telemetry that throws never reaches the app", async () => {
  const telemetry = telemetryWith({ EXPO_PUBLIC_POSTHOG_KEY: POSTHOG_KEY });
  telemetry.identify("user_lia");

  const unserializable: Record<string, unknown> = {};
  Object.defineProperty(unserializable, "count", {
    enumerable: true,
    get: () => {
      throw new Error("unreadable");
    },
  });

  expect(() =>
    telemetry.capture("evidence_attached", unserializable as { count: number }),
  ).not.toThrow();
  await aMinute();
});
