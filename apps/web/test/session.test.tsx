import { screen, waitFor } from "@testing-library/react";
import { internal } from "@urban-legends/backend/api";
import { expect, test } from "vitest";
import { renderAt } from "./renderAt";

test("a first sign-in shows the setup status until the user row lands, then the signed-in home", async () => {
  const { t } = await renderAt("/home", { as: "user_new" });

  const status = await screen.findByText("Setting up your account…");
  expect(status.closest("[role=status]")).not.toBeNull();

  await t.mutation(internal.users.upsertFromClerk, { clerkUserId: "user_new", firstName: "Lia", clerkUpdatedAt: 1 });

  expect(await screen.findByText("Signed in as Lia")).toBeTruthy();
  const users = await t.run((ctx) => ctx.db.query("users").collect());
  expect(users).toEqual([expect.objectContaining({ clerkUserId: "user_new" })]);
});

test("a signed-out visitor to a signed-in route is sent to sign-in, remembering where they were going", async () => {
  const { router, signOut } = await renderAt("/home");

  expect(await screen.findByTestId("clerk-sign-in")).toBeTruthy();
  expect(router.state.location.pathname).toBe("/sign-in");
  expect(router.state.location.search).toEqual({ redirect: "/home" });
  expect(screen.getByTestId("clerk-sign-in").dataset["forceRedirectUrl"]).toBe("/home");
  expect(screen.getByTestId("clerk-sign-in").dataset["signUpUrl"]).toBe("/sign-up?redirect=%2Fhome");
  expect(signOut).not.toHaveBeenCalled();
});

test("sign-in ignores a redirect that would leave the site", async () => {
  await renderAt("/sign-in?redirect=//evil.com");

  const signIn = await screen.findByTestId("clerk-sign-in");
  expect(signIn.dataset["forceRedirectUrl"]).toBe("/home");
  expect(signIn.dataset["signUpUrl"]).toBe("/sign-up");
});

test("sign-up keeps the redirect and links back to sign-in with it", async () => {
  await renderAt("/sign-up?redirect=%2Fhome%3Fx%3D1");

  const signUp = await screen.findByTestId("clerk-sign-up");
  expect(signUp.dataset["forceRedirectUrl"]).toBe("/home?x=1");
  expect(signUp.dataset["signInUrl"]).toBe("/sign-in?redirect=%2Fhome%3Fx%3D1");
});

test("a public route renders signed out, without redirecting or signing out", async () => {
  const { router, signOut } = await renderAt("/");

  expect(await screen.findByRole("heading", { name: "Urban Legends" })).toBeTruthy();
  expect(router.state.location.pathname).toBe("/");
  expect(signOut).not.toHaveBeenCalled();
});

test("a deleted user is taken to the account-deleted page and signed out of Clerk once", async () => {
  const { router, signOut } = await renderAt("/home", {
    as: "user_gone",
    seed: (t) =>
      t.run((ctx) =>
        ctx.db.insert("users", { clerkUserId: "user_gone", clerkUpdatedAt: 1, updatedAt: 1, deletedAt: 1 }),
      ),
  });

  expect(await screen.findByRole("heading", { name: "This account no longer exists" })).toBeTruthy();
  expect(router.state.location.pathname).toBe("/account-deleted");
  await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
  expect(signOut).toHaveBeenCalledWith({ redirectUrl: "/account-deleted" });
});
