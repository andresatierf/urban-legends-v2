import { describe, expect, test } from "bun:test";
import { sessionState } from "./index";

type Viewer =
  | { session: "signedOut" | "provisioning"; user: null }
  | { session: "signedIn"; user: { _id: string } };

const signedIn: Viewer = { session: "signedIn", user: { _id: "u1" } };
const ready = { authLoaded: true, signedIn: true, convexLoading: false };

describe("sessionState", () => {
  test("is loading until Clerk has loaded", () => {
    expect(
      sessionState<Viewer>({ ...ready, authLoaded: false, signedIn: undefined, viewer: undefined }),
    ).toEqual({
      state: "loading",
    });
  });

  test("is signed out when Clerk says so, whatever Convex holds", () => {
    expect(sessionState<Viewer>({ ...ready, signedIn: false, viewer: undefined })).toEqual({
      state: "signedOut",
    });
  });

  test("stays loading while Convex authenticates or the viewer is still on its way", () => {
    expect(sessionState<Viewer>({ ...ready, convexLoading: true, viewer: undefined })).toEqual({
      state: "loading",
    });
    expect(sessionState<Viewer>({ ...ready, viewer: undefined })).toEqual({ state: "loading" });
  });

  test("carries the viewer once Convex has signed them in", () => {
    expect(sessionState<Viewer>({ ...ready, viewer: signedIn })).toEqual({
      state: "signedIn",
      viewer: signedIn,
    });
  });

  test("takes Convex's word for any other session", () => {
    expect(
      sessionState<Viewer>({ ...ready, viewer: { session: "provisioning", user: null } }),
    ).toEqual({
      state: "provisioning",
    });
  });
});
