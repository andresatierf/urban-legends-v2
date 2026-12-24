import { gunzipSync } from "node:zlib";
import * as Sentry from "@sentry/react";
import { ConvexError } from "convex/values";
import { posthog } from "posthog-js/dist/module.slim.no-external";
import { beforeAll, beforeEach, expect, test, vi } from "vitest";
import { createWebTelemetry } from "~/lib/telemetry";

// The real SDKs against a stubbed network: what production would send, and where.

const SENTRY = "https://key@o1.ingest.de.sentry.io/2";
const build = { release: "0123456789ab", environment: "prod" } as const;
const LIA = "user_lia";

let telemetry: ReturnType<typeof createWebTelemetry>;
let competitionId: string | undefined;

// Hoisted above the imports: PostHog keeps the `fetch` it finds as it loads.
const network = vi.hoisted(() => {
  const requests: { url: string; body: unknown }[] = [];
  const fetch = async (url: unknown, init?: { body?: unknown }) => {
    requests.push({ url: String(url), body: init?.body });
    return new Response("{}", { status: 200 });
  };
  Object.assign(globalThis, { fetch });
  Object.assign(window, { fetch });
  return requests;
});

beforeAll(() => {
  window.history.replaceState(null, "", "/c/c1/teams?q=Lia+Costa");
  document.title = "Lia's Team";
});

beforeEach(() => {
  network.length = 0;
});

const sentTo = (host: string) => network.filter(({ url }) => new URL(url).host === host);

async function sentryEvents() {
  await Sentry.flush(1000);
  return sentTo("o1.ingest.de.sentry.io").flatMap(({ body }) => {
    const [, header, payload] = String(body)
      .split("\n")
      .map((line) => JSON.parse(line));
    return header.type === "event" ? [payload] : [];
  });
}

// PostHog gzips what it sends, or sends plain JSON when it distrusts the runtime's gzip, as it does
// under jsdom on Node 22.
const decoded = (body: unknown) =>
  JSON.parse(
    typeof body === "string" ? body : gunzipSync(new Uint8Array(body as ArrayBuffer)).toString(),
  );

// PostHog batches for a few seconds.
async function postHogEvents() {
  await vi.waitFor(() => expect(sentTo("eu.i.posthog.com")).not.toEqual([]), 8000);
  return sentTo("eu.i.posthog.com").flatMap(({ body }) => decoded(body).batch);
}

test("without a DSN or a key nothing starts, and the port answers with nothing", () => {
  const off = createWebTelemetry({
    ...build,
    sentryDsn: undefined,
    posthogKey: "",
    competitionId: () => undefined,
  });
  off.identify(LIA);
  off.capture("$pageview", { route: "/" });

  expect(off.captureException(new Error("boom"))).toBeUndefined();
  expect(off.sessionId()).toBeUndefined();
  expect(Sentry.getClient()).toBeUndefined();
  expect(posthog.__loaded).toBeFalsy();
  expect(network).toEqual([]);
});

// The SDKs are page-wide, so one page's visit runs through the tests below, in order.

test("nothing starts PostHog before sign-in", () => {
  telemetry = createWebTelemetry({
    ...build,
    sentryDsn: SENTRY,
    posthogKey: "phc_test",
    competitionId: () => competitionId,
  });
  telemetry.capture("$pageview", { route: "/" });

  expect(telemetry.sessionId()).toBeUndefined();
  expect(posthog.__loaded).toBeFalsy();
});

test("a page view reaches PostHog EU as the Clerk id, with nothing about the page or browser", async () => {
  competitionId = "c1";
  telemetry.identify(LIA);
  telemetry.capture("$pageview", { route: "/c/$competitionId/teams/$teamId", team_id: "t1" });

  const events = await postHogEvents();
  expect(events).toEqual([
    {
      uuid: expect.any(String),
      event: "$pageview",
      timestamp: expect.any(String),
      properties: {
        token: "phc_test",
        distinct_id: LIA,
        route: "/c/$competitionId/teams/$teamId",
        team_id: "t1",
        competition_id: "c1",
        environment: "prod",
        platform: "web",
        release: "0123456789ab",
        $session_id: telemetry.sessionId(),
        $window_id: expect.any(String),
        $device_id: expect.any(String),
        $is_identified: true,
        $process_person_profile: true,
        $insert_id: expect.any(String),
        $time: expect.any(Number),
        $lib: "web",
        $lib_version: expect.any(String),
        $geoip_disable: true,
      },
    },
  ]);
  // No feature flags, remote config or scripts.
  expect(new Set(sentTo("eu.i.posthog.com").map(({ url }) => new URL(url).pathname))).toEqual(
    new Set(["/e/"]),
  );
  expect([document.cookie, localStorage.length, sessionStorage.length]).toEqual(["", 0, 0]);
});

test("an error reaches Sentry EU tagged, with the Clerk id alone as its User", async () => {
  const team = document.body.appendChild(document.createElement("button"));
  team.setAttribute("aria-label", "Lia's Team");
  team.click();
  const id = telemetry.captureException(new Error("boom"));

  const events = await sentryEvents();
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({ event_id: id, environment: "prod", release: "0123456789ab" });
  expect(events[0].tags).toEqual({
    platform: "web",
    competition_id: "c1",
    posthog_session_id: telemetry.sessionId(),
  });
  expect(events[0].user).toEqual({ id: LIA });
  expect(events[0].sdk.settings).toEqual({ infer_ip: "never" });
  expect(events[0].request.url).toBe(`${window.location.origin}/c/c1/teams`);
  expect(JSON.stringify(events)).not.toContain("Lia");
});

test("an expected refusal is not reported and has no event id", async () => {
  expect(telemetry.captureException(new ConvexError({ code: "notFound" }))).toBeUndefined();
  expect(await sentryEvents()).toEqual([]);
});

test("after sign-out no event is sent, and errors carry no User or session", async () => {
  competitionId = undefined;
  telemetry.reset();
  telemetry.capture("$pageview", { route: "/" });
  telemetry.captureException(new Error("signed out"));

  const [event] = await sentryEvents();
  expect(event.user).toEqual({});
  expect(event.tags).toEqual({ platform: "web" });
  expect(telemetry.sessionId()).toBeUndefined();
});

test("the next User to sign in is a different person", async () => {
  telemetry.identify("user_rui");
  telemetry.capture("$pageview", { route: "/inbox" });

  const events = await postHogEvents();
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    event: "$pageview",
    properties: { distinct_id: "user_rui", route: "/inbox" },
  });
});
