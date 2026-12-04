import aggregate from "@convex-dev/aggregate/convex.config";
import pushNotifications from "@convex-dev/expo-push-notifications/convex.config";
import { defineApp } from "convex/server";

const app = defineApp();
// Registered under its default name, `pushNotifications`: the token store and
// push delivery log docs/storage-schema.md §Push delivery describes.
app.use(pushNotifications);
// Registered under its default name, `aggregate`: the Standings cache over
// `ledger` docs/storage-schema.md §Aggregates describes.
app.use(aggregate);

export default app;
