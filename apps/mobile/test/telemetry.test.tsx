import { expect, jest, test } from "@jest/globals";
import { act, fireEvent, waitFor } from "expo-router/testing-library";
import { renderAt } from "./renderAt";
import { seedSeason, seedUser } from "./seed";

const MEMBER = "user_2026_member";

test("a screen view sends the route template and its ids, as the signed-in User", async () => {
  const { screen, telemetry } = await renderAt(
    (entryId: string | undefined) => `/entries/${entryId!}?from=push`,
    {
      as: MEMBER,
      seed: async (t) => {
        await seedSeason(t, "2026");
        return t.run(async (ctx) => (await ctx.db.query("entries").first())!._id);
      },
    },
  );
  await screen.findByRole("heading", { name: "History" });

  const entryId = screen.getPathname().split("/").at(-1)!;
  expect(telemetry.captured).toEqual([
    {
      event: "$screen",
      properties: { route: "/entries/[entryId]", entry_id: entryId },
      user: MEMBER,
    },
  ]);
});

test("a render crash reaches the error boundary and is reported once, naming the Competition", async () => {
  // React logs what a boundary catches.
  const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
  let competitionId: string | undefined;
  const { screen, telemetry } = await renderAt("/entries/not-an-id", {
    as: MEMBER,
    seed: async (t) => (competitionId = await seedSeason(t, "2026")),
  });

  await screen.findByRole("button", { name: "Retry" });

  expect(telemetry.exceptions).toEqual([
    { error: expect.any(Error), user: MEMBER, competition: competitionId },
  ]);
  consoleError.mockRestore();
});

test("signing out forgets the User, and nothing is sent after it", async () => {
  const { screen, telemetry } = await renderAt("/profile", {
    as: "user_lia",
    seed: (t) => seedUser(t, "user_lia"),
  });
  fireEvent.press(await screen.findByRole("button", { name: "Sign out" }));
  await screen.findByRole("heading", { name: "Sign out?" });
  expect(telemetry.currentUser()).toBe("user_lia");
  const sentSignedIn = telemetry.captured.length;

  // The sheet's confirm is the last "Sign out": the one that opened it sits underneath.
  await act(async () => {
    fireEvent.press(screen.getAllByRole("button", { name: "Sign out" }).at(-1)!);
  });

  await waitFor(() => expect(screen.getPathname()).toBe("/sign-in"));
  expect(telemetry.currentUser()).toBeNull();
  expect(telemetry.currentCompetition()).toBeUndefined();
  expect(telemetry.captured).toHaveLength(sentSignedIn);
});

test("a signed-out visitor sends nothing", async () => {
  const { screen, telemetry } = await renderAt("/");
  await screen.findByText("Sign in");

  expect(telemetry.captured).toEqual([]);
  expect(telemetry.currentUser()).toBeNull();
});
