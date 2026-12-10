import { expect, test } from "@jest/globals";
import { api, internal } from "@urban-legends/backend/api";
import { getFunctionName } from "convex/server";
import { act, waitFor } from "expo-router/testing-library";
import { renderAt } from "./renderAt";

test("a first sign-in shows the setup status until the user row lands, then the signed-in shell", async () => {
  const { screen, t, mutation, releaseMutations } = await renderAt("/", {
    as: "user_new",
    holdMutations: true,
  });

  expect(await screen.findByText("Setting up your account…")).toBeTruthy();
  await waitFor(() => expect(mutation).toHaveBeenCalledTimes(1));
  expect(getFunctionName(mutation.mock.calls[0]![0])).toBe(
    getFunctionName(api.users.ensureCurrent),
  );

  // The webhook lands while ensureCurrent is still in flight.
  await act(async () => {
    await t.mutation(internal.users.upsertFromClerk, {
      clerkUserId: "user_new",
      firstName: "Lia",
      clerkUpdatedAt: 1,
    });
    releaseMutations();
    await mutation.mock.results[0]!.value;
  });

  expect(await screen.findByText("No competition open")).toBeTruthy();
  // `t.run` re-runs the live queries, which re-renders.
  const users = await act(() => t.run((ctx) => ctx.db.query("users").collect()));
  expect(users).toEqual([expect.objectContaining({ clerkUserId: "user_new" })]);
  const ensureCurrentCalls = mutation.mock.calls.filter(
    ([reference]) => getFunctionName(reference) === getFunctionName(api.users.ensureCurrent),
  );
  expect(ensureCurrentCalls).toHaveLength(1);
});

test("a signed-out visitor lands on sign-in", async () => {
  const { screen, signOut } = await renderAt("/");

  expect(await screen.findByText("Sign in")).toBeTruthy();
  expect(screen.getPathname()).toBe("/sign-in");
  expect(signOut).not.toHaveBeenCalled();
});

test("a deleted user is taken to the account-deleted screen and signed out of Clerk once", async () => {
  const { screen, signOut } = await renderAt("/", {
    as: "user_gone",
    seed: (t) =>
      t.run((ctx) =>
        ctx.db.insert("users", {
          clerkUserId: "user_gone",
          clerkUpdatedAt: 1,
          updatedAt: 1,
          deletedAt: 1,
        }),
      ),
  });

  expect(await screen.findByText("This account no longer exists")).toBeTruthy();
  expect(screen.getPathname()).toBe("/account-deleted");
  await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
});
