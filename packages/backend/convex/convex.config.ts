import pushNotifications from "@convex-dev/expo-push-notifications/convex.config";
import { defineApp } from "convex/server";

const app = defineApp();
// Registered under its default name, `pushNotifications`: the token store and
// push delivery log docs/storage-schema.md §Push delivery describes.
app.use(pushNotifications);

export default app;
