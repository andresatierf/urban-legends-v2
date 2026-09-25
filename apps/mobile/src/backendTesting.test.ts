/// <reference types="bun" />
import { expect, test } from "bun:test";
import { api } from "@urban-legends/backend/api";
import { createTestClient, fakeUseAuth, testConvex } from "@urban-legends/backend/testing";
import { modules } from "@urban-legends/backend/testing/modules.jest";

// Proves the backend's test seam resolves from this app; #85 moves this onto
// jest-expo, which keeps the Jest module map.
test("the backend test seam answers the viewer query as signed out", async () => {
  const { t } = createTestClient(testConvex(modules));

  expect(await t.query(api.users.viewer, {})).toEqual({ session: "signedOut", user: null });
  expect(await fakeUseAuth(null)().getToken({ template: "convex" })).toBeNull();
});
