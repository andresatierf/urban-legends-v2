import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { renderAt } from "./renderAt";
import { seedFixtures } from "./seed";

const MEMBER = "user_2026_member";

afterEach(() => {
  vi.restoreAllMocks();
});

test("a page view sends the route template and its ids, as the signed-in User", async () => {
  const { telemetry, seeded } = await renderAt(
    ({ c2026, team2026 }) => `/c/${c2026}/teams/${team2026}/entries?status=approved`,
    { as: MEMBER, seed: seedFixtures },
  );

  await waitFor(() =>
    expect(telemetry.events).toEqual([
      {
        user: MEMBER,
        name: "$pageview",
        properties: {
          route: "/c/$competitionId/teams/$teamId/entries",
          team_id: seeded.team2026,
        },
      },
    ]),
  );
});

test("each page is viewed once: a new path sends a view, new search parameters do not", async () => {
  const { router, telemetry, seeded } = await renderAt(({ c2026 }) => `/c/${c2026}/standings`, {
    as: MEMBER,
    seed: seedFixtures,
  });
  await waitFor(() => expect(telemetry.events).toHaveLength(1));

  await act(() => router.navigate({ href: `/c/${seeded.c2026}/standings?x=1` }));
  await act(() => router.navigate({ href: `/c/${seeded.c2026}/teams` }));

  await waitFor(() => expect(telemetry.events).toHaveLength(2));
  expect(telemetry.events.map(({ properties }) => properties)).toEqual([
    { route: "/c/$competitionId/standings" },
    { route: "/c/$competitionId/teams" },
  ]);
});

test("a path with no route sends a view that does not name it", async () => {
  const { telemetry } = await renderAt("/lia-costa", { as: MEMBER, seed: seedFixtures });

  await waitFor(() => expect(telemetry.events).toHaveLength(1));
  expect(telemetry.events[0]?.properties).toEqual({ route: "*" });
});

test("a signed-out visitor sends no page view", async () => {
  const { telemetry } = await renderAt(({ c2026 }) => `/c/${c2026}/standings`, {
    seed: seedFixtures,
  });
  await screen.findByRole("heading", { name: "Standings" });

  expect(telemetry.events).toEqual([]);
  expect(telemetry.user()).toBeUndefined();
});

test("a render crash caught by the route error boundary is reported once", async () => {
  // React and the router log what a boundary catches.
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const { telemetry } = await renderAt(({ c2026 }) => `/c/${c2026}/entries/not-an-id`, {
    as: MEMBER,
    seed: seedFixtures,
  });

  await screen.findByRole("button", { name: "Retry" });
  expect(telemetry.errors).toEqual([{ user: MEMBER, error: expect.any(Error) }]);
});

test("signing out forgets the User, and nothing more is sent", async () => {
  const { router, telemetry } = await renderAt("/profile", { as: MEMBER, seed: seedFixtures });
  fireEvent.click(await screen.findByRole("button", { name: "Sign out" }));
  expect(telemetry.events).toHaveLength(1);

  await waitFor(() => expect(router.state.location.pathname).toBe("/sign-in"));
  expect(telemetry.user()).toBeUndefined();
  expect(telemetry.events).toHaveLength(1);
});
