import { vi } from "vitest";

import { POSTHOG_HOST } from "../convex/posthogHost";
import posthogSchema from "../node_modules/@posthog/convex/dist/events-only/schema.js";
import type { TestBackend } from "./client";

// PostHog's side of a test: the component on a convex-test backend, and what reached `fetch`. Only a test
// that sets a key needs it, so `testConvex` leaves the component out.

const modules = import.meta.glob("../node_modules/@posthog/convex/dist/events-only/**/*.js");

/**
 * Registers the component and sets a key; undo it with `vi.unstubAllEnvs()`. A deployment gives the
 * component its host through convex.config.ts, but under convex-test it reads the environment.
 */
export function connectPosthog(t: TestBackend): void {
  t.registerComponent("posthog", posthogSchema, modules);
  vi.stubEnv("POSTHOG_PROJECT_TOKEN", "phc_test");
  vi.stubEnv("POSTHOG_HOST", POSTHOG_HOST);
}

type SentEvent = {
  url: string;
  event: string;
  distinct_id: string;
  timestamp: string;
  // PostHog's capture format moves `$session_id` and `$process_person_profile` out of `properties`.
  session_id?: string;
  options: { process_person_profile?: boolean };
  properties: Record<string, unknown>;
};

/** The events in the requests a stubbed `fetch` received, in order. */
export async function sentEvents(calls: [url: string, init: RequestInit][]): Promise<SentEvent[]> {
  const requests = await Promise.all(
    calls.map(async ([url, { body, headers }]) => {
      const zipped = new Headers(headers).get("content-encoding") === "gzip";
      const stream = new Response(body).body!;
      const text = await new Response(
        zipped ? stream.pipeThrough(new DecompressionStream("gzip")) : stream,
      ).text();
      const { batch } = JSON.parse(text) as { batch: Omit<SentEvent, "url">[] };
      return batch.map((event) => ({ ...event, url }));
    }),
  );
  return requests.flat();
}
