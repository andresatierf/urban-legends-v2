import { screen, waitFor, within } from "@testing-library/react";
import type { TestBackend } from "@urban-legends/backend/testing";
import { expect, test } from "vitest";
import { REMEMBERED_COMPETITION_KEY } from "~/lib/rememberedCompetition";
import { chooseOption } from "./controls";
import { renderAt } from "./renderAt";
import { makeDraft, seedFixtures, seedUser, setStatus } from "./seed";

const HOME = "[data-testid=competitions-home]";

// Both fixtures, then `extra` (a draft, a User, the remembered id) before the first render.
function seeding(
  extra?: (
    t: TestBackend,
    ids: Awaited<ReturnType<typeof seedFixtures>>,
  ) => Promise<unknown> | void,
) {
  return async (t: TestBackend) => {
    const ids = await seedFixtures(t);
    await extra?.(t, ids);
    return ids;
  };
}

function remember(id: string) {
  localStorage.setItem(REMEMBERED_COMPETITION_KEY, id);
}

test("signed out, / is the Competitions home, with drafts left out", async () => {
  const { router } = await renderAt("/", { seed: seeding((t, { c2026 }) => makeDraft(t, c2026)) });

  const home = await screen.findByTestId("competitions-home");
  const list = await within(home).findByRole("list", { name: "Competitions" });
  expect(within(list).getByRole("link", { name: "Urban Legends 2025" })).toBeTruthy();
  expect(screen.queryByText("Urban Legends 2026")).toBeNull();
  // One group of Competitions needs no filter.
  expect(within(home).queryByRole("combobox", { name: "Show" })).toBeNull();
  expect(router.state.location.pathname).toBe("/");
});

test("signed in, / opens the remembered Competition over the one the User plays in", async () => {
  const { router, seeded } = await renderAt("/", {
    as: "user_2026_member",
    seed: seeding((_t, { c2025 }) => remember(c2025)),
  });

  await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2025}`));
});

test("a remembered Competition the User can no longer see falls back to the one they play in", async () => {
  const { router, seeded } = await renderAt("/", {
    as: "user_2025_member",
    seed: seeding(async (t, { c2026 }) => {
      await makeDraft(t, c2026);
      remember(c2026);
    }),
  });

  await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2025}`));
});

test("signed in with no TeamMember, no role and nothing remembered, / stays the home", async () => {
  const { router } = await renderAt("/", {
    as: "user_plain",
    seed: seeding((t) => seedUser(t, "user_plain")),
  });

  const home = await screen.findByTestId("competitions-home");
  expect(await within(home).findByText("Urban Legends 2025")).toBeTruthy();
  expect(within(home).getByText("Urban Legends 2026")).toBeTruthy();
  expect(router.state.location.pathname).toBe("/");
});

test("the home is one flat list under a Show filter, each row with its status", async () => {
  await renderAt("/", {
    as: "user_plain",
    seed: seeding(async (t, { c2025, c2026 }) => {
      await seedUser(t, "user_plain");
      await setStatus(t, c2025, "ended");
      await setStatus(t, c2026, "active");
    }),
  });

  const home = within(await screen.findByTestId("competitions-home"));
  await home.findByRole("list", { name: "Competitions" });
  const names = () =>
    within(home.getByRole("list", { name: "Competitions" }))
      .getAllByRole("link")
      .map((link) => link.textContent);
  expect(names()).toEqual(["Urban Legends 2026", "Urban Legends 2025"]);
  expect(home.getByText("Active")).toBeTruthy();
  expect(home.getByText("Ended")).toBeTruthy();

  await chooseOption(home.getByRole("combobox", { name: "Show" }), "Past");
  await waitFor(() => expect(names()).toEqual(["Urban Legends 2025"]));
});

test("All competitions (/?all=true) shows the home to a signed-in User without redirecting", async () => {
  const { router } = await renderAt("/?all=true", {
    as: "user_2026_member",
    seed: seeding((_t, { c2025 }) => remember(c2025)),
  });

  const home = await screen.findByTestId("competitions-home");
  expect(await within(home).findByText("Urban Legends 2026")).toBeTruthy();
  expect(router.state.location.pathname).toBe("/");
  expect(router.state.location.search).toEqual({ all: true });
});

test("the signed-in redirect never paints the home on its way", async () => {
  let painted = false;
  const check = (records: MutationRecord[]) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof Element && (node.matches(HOME) || node.querySelector(HOME) !== null))
          painted = true;
      }
    }
  };
  const observer = new MutationObserver(check);
  observer.observe(document.body, { childList: true, subtree: true });

  try {
    const { router, seeded } = await renderAt("/", {
      as: "user_2026_member",
      seed: seeding((_t, { c2025 }) => remember(c2025)),
    });

    await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2025}`));
    check(observer.takeRecords());
    expect(painted).toBe(false);
  } finally {
    observer.disconnect();
  }
});
