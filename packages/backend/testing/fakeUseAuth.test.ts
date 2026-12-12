import { expect, test } from "vitest";

import { fakeUseAuth } from "./fakeUseAuth";

test.each(["user_live", null])(
  "fakeUseAuth(%s) returns one stable seven-field object whose getToken resolves to the subject",
  async (subject) => {
    const useAuth = fakeUseAuth(subject);
    const auth = useAuth();

    // A fresh object or getToken per call would re-run ConvexProviderWithAuth's
    // effects on every render.
    expect(useAuth()).toBe(auth);
    expect(Object.keys(auth).sort()).toEqual([
      "getToken",
      "isLoaded",
      "isSignedIn",
      "orgId",
      "orgRole",
      "sessionClaims",
      "sessionId",
    ]);
    expect(auth.isLoaded).toBe(true);
    expect(auth.isSignedIn).toBe(subject !== null);
    expect(await auth.getToken({ template: "convex" })).toBe(subject);
  },
);
