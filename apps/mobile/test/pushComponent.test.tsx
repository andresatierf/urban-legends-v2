import { expect, test } from "@jest/globals";
import { api, components } from "@urban-legends/backend/api";
import { testConvex } from "@urban-legends/backend/testing";
import { modules } from "@urban-legends/backend/testing/modules.jest";

// testConvex registers the push component through the Jest stand-in for its
// `/test` entry; this proves that stand-in loads and runs component code here.
test("the push component runs under Jest", async () => {
  const t = testConvex(modules);
  const userId = await t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId: "user_push", clerkUpdatedAt: 1000, updatedAt: 1000 }),
  );

  await t.withIdentity({ subject: "user_push" }).mutation(api.notifications.registerPushToken, {
    token: "ExponentPushToken[push]",
  });

  const status = await t.run((ctx) =>
    ctx.runQuery(components.pushNotifications.public.getStatusForUser, {
      userId,
      logLevel: "ERROR",
    }),
  );
  expect(status).toEqual({ hasToken: true, paused: false });
});
