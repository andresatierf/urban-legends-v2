import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { afterEach, expect, test } from "vitest";

import { api, internal } from "../convex/_generated/api";
import { createTestClient, type TestBackend, testConvex } from "./client";
import { fakeUseAuth } from "./fakeUseAuth";
import { modules } from "./modules.vite";

// Vitest globals are off, so RTL cannot register its own cleanup.
afterEach(cleanup);

// Every viewer session value the Probe rendered, in order.
let sessions: string[] = [];

function Probe() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const viewer = useQuery(api.users.viewer, {});
  const ensureCurrent = useMutation(api.users.ensureCurrent);
  const session = viewer?.session ?? "loading";
  sessions.push(session);

  return (
    <>
      <p>isLoading: {String(isLoading)}</p>
      <p>isAuthenticated: {String(isAuthenticated)}</p>
      <p>session: {session}</p>
      <p>firstName: {(viewer?.session === "signedIn" && viewer.user.firstName) || "none"}</p>
      <button type="button" onClick={() => void ensureCurrent({})}>
        ensure current
      </button>
    </>
  );
}

type UseAuth = ReturnType<typeof fakeUseAuth>;

// `fakeUseAuth(subject)` whose token arrives `delayMs` late, as Clerk's does
// after a network round trip. An instant token lets the signed-in result
// replace an anonymous one before React re-renders, hiding a signedOut flash.
function lateTokenUseAuth(subject: string, delayMs: number): UseAuth {
  const auth = fakeUseAuth(subject)();
  const late: ReturnType<UseAuth> = {
    ...auth,
    getToken: async (options) => {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return auth.getToken(options);
    },
  };

  return () => late;
}

// Seeds the backend, then renders the Probe under the real Clerk provider,
// the way an app's `renderAt` will.
async function renderProbe(useAuth: UseAuth, seed?: (t: TestBackend) => Promise<unknown>) {
  sessions = [];
  const { client, t } = createTestClient(testConvex(modules));
  await seed?.(t);

  render(
    <ConvexProviderWithClerk client={client} useAuth={useAuth}>
      <Probe />
    </ConvexProviderWithClerk>,
  );

  return { t };
}

test.each([
  ["at once", fakeUseAuth("user_live")],
  ["100 ms late", lateTokenUseAuth("user_live", 100)],
])(
  "a signed-in subject whose token arrives %s renders signedIn, and never signedOut on the way",
  async (_, useAuth) => {
    await renderProbe(useAuth, (t) =>
      t.run((ctx) =>
        ctx.db.insert("users", {
          clerkUserId: "user_live",
          firstName: "Lia",
          clerkUpdatedAt: 1,
          updatedAt: 1,
        }),
      ),
    );

    expect(await screen.findByText("session: signedIn")).toBeTruthy();
    expect(screen.getByText("isAuthenticated: true")).toBeTruthy();
    expect(screen.getByText("firstName: Lia")).toBeTruthy();
    expect(sessions).not.toContain("signedOut");
  },
);

test("a signed-out subject renders signedOut once auth has settled", async () => {
  await renderProbe(fakeUseAuth(null));

  expect(await screen.findByText("session: signedOut")).toBeTruthy();
  expect(screen.getByText("isLoading: false")).toBeTruthy();
  expect(screen.getByText("isAuthenticated: false")).toBeTruthy();
});

test("a mutation fired from the screen re-renders the queries it touched", async () => {
  await renderProbe(fakeUseAuth("user_new"));
  expect(await screen.findByText("session: provisioning")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "ensure current" }));

  expect(await screen.findByText("session: signedIn")).toBeTruthy();
});

test("a mutation run on the returned t re-renders the screen", async () => {
  const { t } = await renderProbe(fakeUseAuth("user_new"));
  expect(await screen.findByText("session: provisioning")).toBeTruthy();

  await t.mutation(internal.users.upsertFromClerk, { clerkUserId: "user_new", clerkUpdatedAt: 1 });

  expect(await screen.findByText("session: signedIn")).toBeTruthy();
});
