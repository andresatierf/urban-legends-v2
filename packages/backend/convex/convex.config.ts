import aggregate from "@convex-dev/aggregate/convex.config";
import pushNotifications from "@convex-dev/expo-push-notifications/convex.config";
import posthog from "@posthog/convex/events-only/convex.config";
import { defineApp } from "convex/server";
import { v } from "convex/values";

import { POSTHOG_HOST } from "./posthogHost";

const app = defineApp({ env: { POSTHOG_PROJECT_TOKEN: v.optional(v.string()) } });
// Registered under its default name, `pushNotifications`: the token store and
// push delivery log docs/storage-schema.md §Push delivery describes.
app.use(pushNotifications);
// Registered under its default name, `aggregate`: the Standings cache over
// `ledger` docs/storage-schema.md §Aggregates describes.
app.use(aggregate);
// Registered under its default name, `posthog`: what posthog.ts sends events through.
app.use(posthog, {
  env: {
    POSTHOG_PROJECT_TOKEN: app.env.POSTHOG_PROJECT_TOKEN,
    POSTHOG_HOST,
  },
});

export default app;
