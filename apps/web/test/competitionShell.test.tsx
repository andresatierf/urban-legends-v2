import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { TestBackend } from "@urban-legends/backend/testing";
import { describe, expect, test } from "vitest";
import { formatInstant } from "~/lib/datetime";
import { REMEMBERED_COMPETITION_KEY } from "~/lib/rememberedCompetition";
import { visibleText } from "./controls";
import { renderAt } from "./renderAt";
import { makeDraft, seedAdmin, seedFixtures, seedReviewer } from "./seed";

type Ids = Awaited<ReturnType<typeof seedFixtures>>;

// Both fixtures, then `extra` (a draft, a role, the remembered id) before the first render.
function seeding(extra?: (t: TestBackend, ids: Ids) => Promise<unknown> | void) {
  return async (t: TestBackend) => {
    const ids = await seedFixtures(t);
    await extra?.(t, ids);
    return ids;
  };
}

// jsdom applies no CSS, so the rail, the phone header and the tabs are all in
// the DOM at once: every query is scoped to its landmark.
const sidebar = () => screen.getByRole("complementary", { name: "Sidebar" });
const sections = () => within(sidebar()).getByRole("navigation", { name: "Sections" });
const linkNames = (container: HTMLElement) =>
  within(container)
    .getAllByRole("link")
    .map((link) => link.textContent);

describe("not-found and drafts", () => {
  const draft = seeding((t, { c2026 }) => makeDraft(t, c2026));

  for (const as of [null, "user_2026_member"]) {
    test(`an unknown id is not-found (${as ?? "signed out"})`, async () => {
      await renderAt("/c/not-an-id", { as, seed: draft });

      expect(await screen.findByRole("heading", { name: "Page not found" })).toBeTruthy();
    });

    test(`a draft is not-found and never named (${as ?? "signed out"})`, async () => {
      await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, { as, seed: draft });

      expect(await screen.findByRole("heading", { name: "Page not found" })).toBeTruthy();
      expect(screen.queryByText("Urban Legends 2026")).toBeNull();
    });
  }

  test("an Admin sees the draft's Overview", async () => {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, {
      as: "user_admin",
      seed: seeding(async (t, { c2026 }) => {
        await makeDraft(t, c2026);
        await seedAdmin(t);
      }),
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Urban Legends 2026" }),
    ).toBeTruthy();
  });

  test("the draft's Competition manager sees its Overview", async () => {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, { as: "user_2026_creator", seed: draft });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Urban Legends 2026" }),
    ).toBeTruthy();
  });
});

describe("the remembered Competition", () => {
  test("is written when the Competition is found", async () => {
    const { seeded } = await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, {
      as: "user_2026_creator",
      seed: seeding((t, { c2026 }) => makeDraft(t, c2026)),
    });

    await screen.findByRole("heading", { level: 1, name: "Urban Legends 2026" });
    await waitFor(() =>
      expect(localStorage.getItem(REMEMBERED_COMPETITION_KEY)).toBe(seeded.c2026),
    );
  });

  test("is not written on not-found", async () => {
    await renderAt("/c/not-an-id", { seed: seeding() });

    await screen.findByRole("heading", { name: "Page not found" });
    expect(localStorage.getItem(REMEMBERED_COMPETITION_KEY)).toBeNull();
  });

  test("is not replaced on not-found", async () => {
    const { seeded } = await renderAt("/c/not-an-id", {
      seed: seeding((_t, { c2025 }) => localStorage.setItem(REMEMBERED_COMPETITION_KEY, c2025)),
    });

    await screen.findByRole("heading", { name: "Page not found" });
    expect(localStorage.getItem(REMEMBERED_COMPETITION_KEY)).toBe(seeded.c2025);
  });
});

describe("the rail's sections", () => {
  async function railAs(as: string, extra?: (t: TestBackend, ids: Ids) => Promise<unknown>) {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, { as, seed: seeding(extra) });
    // The loading shell's aside is replaced once the Competition is found.
    await screen.findByRole("navigation", { name: "Sections" });
    return sections();
  }

  test("a Spectator gets the public four only", async () => {
    const nav = await railAs("user_2026_requester");

    expect(linkNames(nav)).toEqual(["Overview", "Standings", "Teams", "Missions"]);
    expect(within(nav).queryByText("Your team")).toBeNull();
  });

  test("a Player adds Your team, with My team and Entries", async () => {
    const nav = await railAs("user_2026_member");

    expect(within(nav).getByText("Your team")).toBeTruthy();
    expect(within(nav).getByRole("link", { name: "My team" })).toBeTruthy();
    expect(within(nav).getByRole("link", { name: "Entries" })).toBeTruthy();
    expect(within(nav).queryByRole("link", { name: "Review" })).toBeNull();
    expect(within(nav).queryByRole("link", { name: "Manage" })).toBeNull();
  });

  test("a Reviewer adds Review only", async () => {
    const nav = await railAs("user_reviewer", (t, { c2026 }) => seedReviewer(t, c2026));

    expect(within(nav).getByRole("link", { name: "Review" })).toBeTruthy();
    expect(within(nav).queryByRole("link", { name: "Manage" })).toBeNull();
    expect(within(nav).queryByText("Your team")).toBeNull();
  });

  test("a Competition manager adds Review and Manage", async () => {
    const nav = await railAs("user_2026_creator");

    expect(within(nav).getByRole("link", { name: "Review" })).toBeTruthy();
    expect(within(nav).getByRole("link", { name: "Manage" })).toBeTruthy();
  });

  test("an Admin adds Review and Manage without a grant", async () => {
    const nav = await railAs("user_admin", seedAdmin);

    expect(within(nav).getByRole("link", { name: "Review" })).toBeTruthy();
    expect(within(nav).getByRole("link", { name: "Manage" })).toBeTruthy();
  });

  test("Manage's sub-sections expand only while inside Manage", async () => {
    const { router, seeded } = await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, {
      as: "user_2026_creator",
      seed: seeding(),
    });
    // The loading shell's aside is replaced once the Competition is found.
    await screen.findByRole("navigation", { name: "Sections" });
    expect(within(sections()).queryByRole("link", { name: "Ledger" })).toBeNull();

    await router.navigate({ to: `/c/${seeded.c2026}/manage` });

    expect(await within(sections()).findByRole("link", { name: "Ledger" })).toBeTruthy();
    expect(within(sections()).getByRole("link", { name: "Lifecycle" })).toBeTruthy();
  });
});

describe("the phone tabs", () => {
  async function tabsAs(as: string) {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, { as, seed: seeding() });
    return screen.findByRole("navigation", { name: "Tabs" });
  }

  test("a Spectator gets the public four, then More", async () => {
    const tabs = await tabsAs("user_2026_requester");

    expect(linkNames(tabs)).toEqual(["Overview", "Standings", "Teams", "Missions"]);
    expect(within(tabs).getByRole("button", { name: "More" })).toBeTruthy();
  });

  test("a Player gets their own four, then More", async () => {
    const tabs = await tabsAs("user_2026_member");

    expect(linkNames(tabs)).toEqual(["Overview", "Entries", "Standings", "My team"]);
    expect(within(tabs).getByRole("button", { name: "More" })).toBeTruthy();
  });
});

describe("the phone drawer", () => {
  async function openFrom(opener: () => HTMLElement) {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}/teams`, {
      as: "user_2026_requester",
      seed: seeding(),
    });
    await screen.findByRole("navigation", { name: "Tabs" });
    const button = opener();
    button.focus();
    fireEvent.click(button);
    return { button, drawer: within(await screen.findByRole("dialog", { name: "Sidebar" })) };
  }
  const tabsMore = () =>
    within(screen.getByRole("navigation", { name: "Tabs" })).getByRole("button", { name: "More" });

  test("opens on --scrim with a visible Close, focus on the current section's link", async () => {
    const { button, drawer } = await openFrom(tabsMore);

    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(drawer.getByRole("button", { name: "Close" })).toBeTruthy();
    const current = drawer.getByRole("link", { name: "Teams" });
    expect(current.getAttribute("aria-current")).toBe("page");
    await waitFor(() => expect(document.activeElement).toBe(current));
  });

  test("Esc closes it and returns focus to the button that opened it", async () => {
    const { button } = await openFrom(tabsMore);

    fireEvent.keyDown(document.activeElement!, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Sidebar" })).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(button));
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  test("following a link in it closes it", async () => {
    const { drawer } = await openFrom(tabsMore);

    fireEvent.click(drawer.getByRole("link", { name: "Standings" }));

    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Sidebar" })).toBeNull());
  });
});

describe("the frame", () => {
  // The phone header; jsdom also counts the PageHeader's <header> inside main as a banner.
  const banner = () => screen.getAllByRole("banner")[0]!;
  const atStandings = (as: string) =>
    renderAt(({ c2026 }: Ids) => `/c/${c2026}/standings`, { as, seed: seeding() });

  test("the skip link is the first Tab stop and moves focus to main", async () => {
    await atStandings("user_2026_requester");
    await screen.findByRole("heading", { name: "Standings" });

    const stops = document.querySelectorAll<HTMLElement>(
      "a[href], button, input, [tabindex]:not([tabindex='-1'])",
    );
    const skip = screen.getByRole("link", { name: "Skip to content" });
    expect(stops[0]).toBe(skip);

    fireEvent.click(skip);

    expect(document.activeElement).toBe(screen.getByRole("main"));
  });

  test("the phone header's Menu button is labelled, not icon-only, and opens the drawer", async () => {
    await atStandings("user_2026_requester");
    await screen.findByRole("heading", { name: "Standings" });

    const menu = within(banner()).getByRole("button", { name: "Menu" });
    expect(menu.textContent).toBe("Menu");
    expect(menu.getAttribute("aria-haspopup")).toBe("dialog");
    fireEvent.click(menu);

    expect(await screen.findByRole("dialog", { name: "Sidebar" })).toBeTruthy();
    expect(menu.getAttribute("aria-expanded")).toBe("true");
  });

  test("the Inbox is labelled in the rail footer and a bell in the phone header", async () => {
    await atStandings("user_2026_member");
    await screen.findByRole("heading", { name: "Standings" });

    expect(visibleText(within(sidebar()).getByRole("link", { name: "Inbox" }))).toBe("Inbox");
    const bell = within(banner()).getByRole("link", { name: "Inbox" });
    expect(bell.textContent).toBe("");
  });

  test("the bottom tabs are labels only", async () => {
    await atStandings("user_2026_requester");
    const tabs = await screen.findByRole("navigation", { name: "Tabs" });

    expect(tabs.querySelector("svg")).toBeNull();
  });
});

describe("a route change", () => {
  test("focuses the new page's h1 and titles the document; the first load moves nothing", async () => {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}/standings`, {
      as: "user_2026_requester",
      seed: seeding(),
    });
    const standings = await screen.findByRole("heading", { level: 1, name: "Standings" });
    expect(document.activeElement).not.toBe(standings);

    const teamsLink = within(sections()).getByRole("link", { name: "Teams" });
    teamsLink.focus();
    fireEvent.click(teamsLink);

    const teams = await screen.findByRole("heading", { level: 1, name: "Teams" });
    await waitFor(() => expect(document.activeElement).toBe(teams));
    expect(document.title).toBe("Teams · Urban Legends 2026 · Urban Legends");
  });

  test("from a link in the drawer lands on the h1, not back on the drawer's opener", async () => {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}/standings`, {
      as: "user_2026_requester",
      seed: seeding(),
    });
    await screen.findByRole("heading", { level: 1, name: "Standings" });
    const menu = screen.getByRole("button", { name: "Menu" });
    menu.focus();
    fireEvent.click(menu);
    const drawer = within(await screen.findByRole("dialog", { name: "Sidebar" }));

    fireEvent.click(drawer.getByRole("link", { name: "Teams" }));

    const teams = await screen.findByRole("heading", { level: 1, name: "Teams" });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Sidebar" })).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(teams));
  });
});

describe("the switcher", () => {
  async function pick(name: string) {
    fireEvent.click(
      await within(sidebar()).findByRole("button", { name: /Urban Legends 2026|All competitions/ }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name }));
  }

  test("keeps the section when switching Competition", async () => {
    const { router, seeded } = await renderAt(({ c2026 }: Ids) => `/c/${c2026}/standings`, {
      as: "user_2026_creator",
      seed: seeding(),
    });
    await screen.findByRole("heading", { name: "Standings" });

    await pick("Urban Legends 2025");

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2025}/standings`),
    );
  });

  test("opens a Competition's Overview from outside one, and offers All competitions", async () => {
    const { router, seeded } = await renderAt(() => "/profile", {
      as: "user_2026_creator",
      seed: seeding(),
    });
    await screen.findByRole("heading", { name: "Profile" });

    fireEvent.click(within(sidebar()).getByRole("button", { name: /All competitions/ }));
    expect(await screen.findByRole("menuitem", { name: "All competitions" })).toBeTruthy();
    fireEvent.click(screen.getByRole("menuitem", { name: "Urban Legends 2025" }));

    await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2025}`));
  });
});

test("the Overview shows the description, status and dates in the Competition's zone", async () => {
  const { t, seeded } = await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, { seed: seeding() });
  const competition = await t.run((ctx) => ctx.db.get(seeded.c2026));
  if (competition === null) throw new Error("no 2026 fixture");

  // The badge also sits in the rail's switcher, so the rest is read from the main column.
  await screen.findByRole("heading", { level: 1, name: "Urban Legends 2026" });
  const main = within(screen.getByRole("main"));
  expect(main.getByText(competition.description)).toBeTruthy();
  expect(main.getByText("Active")).toBeTruthy();
  expect(main.getByText(/Europe\/Lisbon/)).toBeTruthy();
  expect(
    main.getByText(new RegExp(formatInstant(competition.startsAt, "Europe/Lisbon"))),
  ).toBeTruthy();
});
