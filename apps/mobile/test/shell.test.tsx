import AsyncStorage from "@react-native-async-storage/async-storage";
import { describe, expect, jest, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { router } from "expo-router";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { Linking, Modal } from "react-native";
import { expectTarget } from "./a11y";
import { renderAt } from "./renderAt";
import {
  grantAdmin,
  grantReviewer,
  remember,
  seedNotifications,
  seedSeason,
  seedUser,
  userIdOf,
} from "./seed";
import { findTab, queryTab, tabLabels } from "./shell";

// Seeds 2026 before 2025, so listForViewer (newest first) lists 2025 first.
async function seedBoth(t: TestBackend, status: "active" | "registration" = "active") {
  const y2026 = await seedSeason(t, "2026", status);
  const y2025 = await seedSeason(t, "2025", status);
  return { y2026, y2025 };
}

const homeHeading = (screen: Awaited<ReturnType<typeof renderAt>>["screen"], name: string) =>
  screen.findByRole("heading", { name });

test("Home opens on the remembered Competition while it is still visible", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      const { y2025 } = await seedBoth(t);
      await remember(y2025);
    },
  });

  expect(await homeHeading(screen, "Urban Legends 2025")).toBeTruthy();
});

test("with nothing remembered, Home opens on the Competition the User plays in, though another is listed first", async () => {
  const { screen } = await renderAt("/", { as: "user_2026_member", seed: (t) => seedBoth(t) });

  expect(await homeHeading(screen, "Urban Legends 2026")).toBeTruthy();
});

test("a Spectator opens on the Registration that opened most recently", async () => {
  const { screen } = await renderAt("/", {
    as: "user_fresh",
    seed: async (t) => {
      await seedBoth(t, "registration");
      await seedUser(t, "user_fresh");
    },
  });

  expect(await homeHeading(screen, "Urban Legends 2026")).toBeTruthy();
});

test.each([
  ["every visible Competition has ended", (t: TestBackend) => seedSeason(t, "2026", "ended")],
  ["there are no Competitions", async () => {}],
])(
  "with no Competition open (%s), the User sees No competition open and no tabs",
  async (_, seedCompetitions) => {
    const { screen } = await renderAt("/", {
      as: "user_2026_member",
      seed: async (t) => {
        await seedCompetitions(t);
        // The fixture's own member, or a plain User when nothing was seeded.
        if ((await t.run((ctx) => ctx.db.query("users").collect())).length === 0)
          await seedUser(t, "user_2026_member");
      },
    });

    expect(await screen.findByRole("heading", { name: "No competition open" })).toBeTruthy();
    expect(queryTab(screen, "Home")).toBeNull();

    fireEvent.press(screen.getByRole("link", { name: "Switch competition" }));
    await waitFor(() => expect(screen.getPathname()).toBe("/switch-competition"));
  },
);

test("No competition open links to Profile", async () => {
  const { screen } = await renderAt("/", {
    as: "user_fresh",
    seed: (t) => seedUser(t, "user_fresh"),
  });

  fireEvent.press(await screen.findByRole("link", { name: "Profile" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/profile"));
});

const PLAYER_TABS = ["Home", "Entries", "Missions", "My team", "Standings"];
const SPECTATOR_TABS = ["Home", "Missions", "Teams", "Standings"];

test("a Spectator gets Teams but not Entries or My Team", async () => {
  const { screen } = await renderAt("/", {
    as: "user_fresh",
    seed: async (t) => {
      await seedSeason(t, "2026", "registration");
      await seedUser(t, "user_fresh");
    },
  });

  await findTab(screen, "Teams");
  expect(tabLabels(screen)).toEqual(SPECTATOR_TABS);
});

test("a Player gets Entries and My Team but not Teams", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: (t) => seedSeason(t, "2026"),
  });

  await findTab(screen, "Entries");
  expect(tabLabels(screen)).toEqual(PLAYER_TABS);
});

test("joining a Team reveals the player tabs without leaving the current tab", async () => {
  let competitionId: Id<"competitions"> | undefined;
  let userId: Id<"users"> | undefined;
  const { screen, t } = await renderAt("/", {
    as: "user_fresh",
    seed: async (t) => {
      competitionId = await seedSeason(t, "2026", "registration");
      userId = await seedUser(t, "user_fresh");
    },
  });

  fireEvent.press(await findTab(screen, "Standings"));
  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));
  expect(tabLabels(screen)).toEqual(SPECTATOR_TABS);

  await act(() =>
    t.run(async (ctx) => {
      const team = await ctx.db
        .query("teams")
        .withIndex("by_competition", (q) => q.eq("competitionId", competitionId!))
        .first();
      await ctx.db.insert("teamMembers", {
        teamId: team!._id,
        userId: userId!,
        competitionId: competitionId!,
        role: "member",
        joinedAt: 1,
        createdBy: userId!,
        updatedAt: 1,
      });
    }),
  );

  await findTab(screen, "Entries");
  expect(tabLabels(screen)).toEqual(PLAYER_TABS);
  expect(screen.getPathname()).toBe("/standings");
});

test("switching Competition from Profile resets the shell to the new Competition's Home and remembers it", async () => {
  let y2025: Id<"competitions"> | undefined;
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      ({ y2025 } = await seedBoth(t));
    },
  });

  expect(await homeHeading(screen, "Urban Legends 2026")).toBeTruthy();
  fireEvent.press(await findTab(screen, "Standings"));
  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));

  fireEvent.press(screen.getByRole("link", { name: "Profile" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/profile"));
  fireEvent.press(await screen.findByRole("link", { name: "Switch competition" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/switch-competition"));
  fireEvent.press(await screen.findByRole("link", { name: /^Urban Legends 2025,/ }));

  expect(await homeHeading(screen, "Urban Legends 2025")).toBeTruthy();
  expect(screen.getPathname()).toBe("/");
  expect(router.canGoBack()).toBe(false);
  expect(await AsyncStorage.getItem("selectedCompetition")).toBe(y2025);
});

test.each([
  ["Urban Legends 2026", "directly"],
  ["Urban Legends 2025", "directly"],
  ["Urban Legends 2025", "through Profile"],
])(
  "from No competition open, picking %s (%s) opens its Home with nothing behind it",
  async (name, route) => {
    const { screen } = await renderAt("/", {
      as: "user_fresh",
      seed: async (t) => {
        // A Spectator is never defaulted into an active Competition or an ended one.
        await seedSeason(t, "2026", "active");
        await seedSeason(t, "2025", "ended");
        await seedUser(t, "user_fresh");
      },
    });

    if (route === "through Profile") {
      fireEvent.press(await screen.findByRole("link", { name: "Profile" }));
      await waitFor(() => expect(screen.getPathname()).toBe("/profile"));
    }
    fireEvent.press(await screen.findByRole("link", { name: "Switch competition" }));
    fireEvent.press(await screen.findByRole("link", { name: new RegExp(`^${name},`) }));

    expect(await homeHeading(screen, name)).toBeTruthy();
    expect(screen.getPathname()).toBe("/");
    expect(await findTab(screen, "Home")).toBeTruthy();
    // Back from Home leaves the app rather than returning to Profile or the list.
    expect(router.canGoBack()).toBe(false);
  },
);

test("opened straight at Switch competition with nothing open, picking a Competition opens its Home with nothing behind it", async () => {
  const { screen } = await renderAt("/switch-competition", {
    as: "user_fresh",
    seed: async (t) => {
      await seedSeason(t, "2025", "ended");
      await seedUser(t, "user_fresh");
    },
  });

  fireEvent.press(await screen.findByRole("link", { name: /^Urban Legends 2025,/ }));

  expect(await homeHeading(screen, "Urban Legends 2025")).toBeTruthy();
  expect(screen.getPathname()).toBe("/");
  expect(router.canGoBack()).toBe(false);
});

test("Switch competition never lists a draft, even to its manager", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_creator",
    seed: async (t) => {
      await seedSeason(t, "2026", "draft");
      await seedSeason(t, "2025", "ended");
    },
  });

  fireEvent.press(await screen.findByRole("link", { name: "Switch competition" }));
  expect(await screen.findByRole("heading", { name: "Past" })).toBeTruthy();
  expect(screen.getByRole("link", { name: /^Urban Legends 2025,/ })).toBeTruthy();
  expect(screen.queryByText("Urban Legends 2026")).toBeNull();
});

test("Switch competition lists open Competitions, then ended ones under Past, the current one marked", async () => {
  const { screen } = await renderAt("/switch-competition", {
    as: "user_2026_member",
    seed: async (t) => {
      await seedSeason(t, "2026", "active");
      await seedSeason(t, "2025", "ended");
    },
  });

  const current = await screen.findByRole("link", { name: /^Urban Legends 2026,/ });
  expect(current.props.accessibilityLabel).toBe("Urban Legends 2026, Active, Current");
  expect(current.props.accessibilityState).toMatchObject({ selected: true });
  expect(within(current).getByText("Current")).toBeTruthy();
  expectTarget(current);

  const past = screen.getByRole("link", { name: /^Urban Legends 2025,/ });
  expect(past.props.accessibilityLabel).toBe("Urban Legends 2025, Ended");
  expect(past.props.accessibilityState?.selected).toBeFalsy();
  expect(screen.getByRole("heading", { name: "Past" })).toBeTruthy();
});

describe("the role-holder line", () => {
  test.each([
    [
      "a Reviewer",
      async (t: TestBackend, competitionId: Id<"competitions">) =>
        grantReviewer(t, await seedUser(t, "user_role"), competitionId),
    ],
    ["an Admin", async (t: TestBackend) => grantAdmin(t, await seedUser(t, "user_role"))],
  ])("shows for %s and opens the Competition on the web", async (_, grant) => {
    const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    let competitionId: Id<"competitions"> | undefined;
    const { screen } = await renderAt("/", {
      as: "user_role",
      seed: async (t) => {
        competitionId = await seedSeason(t, "2026", "registration");
        await grant(t, competitionId);
      },
    });

    fireEvent.press(await screen.findByRole("link", { name: "Open on the web" }));

    expect(openURL).toHaveBeenCalledTimes(1);
    expect(openURL).toHaveBeenCalledWith(`https://web.test/c/${competitionId}`);
    openURL.mockRestore();
  });

  test("is absent for a Player", async () => {
    const { screen } = await renderAt("/", {
      as: "user_2026_member",
      seed: (t) => seedSeason(t, "2026"),
    });

    expect(await homeHeading(screen, "Urban Legends 2026")).toBeTruthy();
    await findTab(screen, "Entries");
    expect(screen.queryByText("Open on the web")).toBeNull();
  });
});

describe("every tab's header", () => {
  type Seed = (t: TestBackend) => Promise<unknown>;
  const TABS: [url: string, as: string, seed: Seed][] = [
    ["/", "user_2026_member", (t) => seedSeason(t, "2026")],
    ["/entries", "user_2026_member", (t) => seedSeason(t, "2026")],
    ["/missions", "user_2026_member", (t) => seedSeason(t, "2026")],
    ["/team", "user_2026_member", (t) => seedSeason(t, "2026")],
    ["/standings", "user_2026_member", (t) => seedSeason(t, "2026")],
    [
      "/teams",
      "user_fresh",
      async (t) => {
        await seedSeason(t, "2026", "registration");
        await seedUser(t, "user_fresh");
      },
    ],
  ];

  test.each(
    TABS.flatMap(
      ([url, as, seed]): [url: string, label: string, target: string, as: string, seed: Seed][] => [
        [url, "Inbox", "/inbox", as, seed],
        [url, "Profile", "/profile", as, seed],
      ],
    ),
  )("on %s has a %s link to %s", async (url, label, target, as, seed) => {
    const { screen } = await renderAt(url, { as, seed });

    fireEvent.press(await screen.findByRole("link", { name: label }));
    await waitFor(() => expect(screen.getPathname()).toBe(target));
  });
});

describe("the tab bar", () => {
  const player = { as: "user_2026_member", seed: (t: TestBackend) => seedSeason(t, "2026") };

  test("names each tab with its position and marks the current one selected", async () => {
    const { screen } = await renderAt("/standings", player);

    const standings = await findTab(screen, "Standings");
    expect(standings.props.accessibilityLabel).toBe("Standings, tab, 5 of 5");
    expect(standings.props.accessibilityState).toMatchObject({ selected: true });
    expect((await findTab(screen, "Home")).props.accessibilityState?.selected).toBeFalsy();
  });

  test("marks the active tab by weight and an indicator, not colour alone", async () => {
    const { screen } = await renderAt("/", player);

    const label = (tab: string) =>
      within(screen.getByRole("button", { name: new RegExp(`^${tab}, tab`) })).getByText(tab);
    await findTab(screen, "Home");
    expect(label("Home").props.className).toMatch(/\bfont-semibold\b/);
    expect(label("Home").props.className).toMatch(/\btext-primary\b/);
    expect(label("Standings").props.className).toMatch(/\bfont-regular\b/);
    expect(label("Standings").props.className).toMatch(/\btext-muted-foreground\b/);
    expect(
      screen
        .getByLabelText("Home, tab, 1 of 5")
        .findAll((node) => String(node.props.className ?? "").includes("bg-primary")).length,
    ).toBeGreaterThan(0);
  });

  test("labels wrap rather than truncate, cap their scale and have a 48pt target with the Large Content Viewer", async () => {
    const { screen } = await renderAt("/", player);

    for (const name of PLAYER_TABS) {
      const tab = await findTab(screen, name);
      expectTarget(tab);
      expect(tab.props.accessibilityShowsLargeContentViewer).toBe(true);
      expect(tab.props.accessibilityLargeContentTitle).toBe(name);
      const label = within(tab).getByText(name);
      expect(label.props.numberOfLines).toBeUndefined();
      expect(label.props.maxFontSizeMultiplier).toBeGreaterThan(1);
    }
  });

  test("pressing a tab opens its section", async () => {
    const { screen } = await renderAt("/", player);

    fireEvent.press(await findTab(screen, "Missions"));
    await waitFor(() => expect(screen.getPathname()).toBe("/missions"));
    expect((await findTab(screen, "Missions")).props.accessibilityState).toMatchObject({
      selected: true,
    });
  });
});

describe("the InboxBell", () => {
  test("is one 48pt link named with the unread count, with a capped badge hidden from the screen reader", async () => {
    const { screen } = await renderAt("/", {
      as: "user_2026_member",
      seed: async (t) => {
        const competitionId = await seedSeason(t, "2026");
        await seedNotifications(t, await userIdOf(t, "user_2026_member"), [
          { competitionId, event: { kind: "competitionStarted" } },
          { competitionId, event: { kind: "competitionStarted" } },
        ]);
      },
    });

    const bell = await screen.findByRole("link", { name: "Inbox, 2 unread" });
    expectTarget(bell);
    expect(bell.props.accessibilityShowsLargeContentViewer).toBe(true);
    expect(bell.props.accessibilityLargeContentTitle).toBe("Inbox, 2 unread");
    expect(within(bell).queryByText("2")).toBeNull();
    const badge = within(bell).getByText("2", { includeHiddenElements: true });
    expect(badge.props.maxFontSizeMultiplier).toBeGreaterThan(1);
    expect(badge.props.className).toMatch(/\btext-caption\b/);
  });
});

describe("the Menu button and drawer", () => {
  const open = async () => {
    const rendered = await renderAt("/", {
      as: "user_2026_member",
      seed: (t: TestBackend) => seedSeason(t, "2026"),
    });
    const menu = await rendered.screen.findByRole("button", { name: "Menu" });
    return { ...rendered, menu };
  };

  test("the header's Menu button is labelled and says whether the drawer is open", async () => {
    const { screen, menu } = await open();

    expectTarget(menu);
    expect(within(menu).getByText("Menu")).toBeTruthy();
    expect(menu.props.accessibilityState?.expanded).toBe(false);
    fireEvent.press(menu);

    expect(await screen.findByRole("heading", { name: "Menu" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Menu", hidden: true }).props.accessibilityState,
    ).toMatchObject({ expanded: true });
  });

  test("the drawer is a modal on the scrim with a visible Close", async () => {
    const { screen, menu } = await open();
    fireEvent.press(menu);

    const drawer = screen.UNSAFE_getByType(Modal);
    expect(drawer.props.visible).toBe(true);
    expect(
      drawer.findAll((node) => String(node.props.className ?? "").includes("bg-scrim")).length,
    ).toBeGreaterThan(0);

    const close = screen.getByRole("button", { name: "Close" });
    expectTarget(close);
    fireEvent.press(close);
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Menu" })).toBeNull());
  });

  test.each([
    ["Switch competition", "/switch-competition"],
    ["Inbox", "/inbox"],
    ["Profile", "/profile"],
    ["Settings", "/settings"],
  ])("the drawer's %s link opens %s and closes the drawer", async (label, target) => {
    const { screen, menu } = await open();
    fireEvent.press(menu);

    const drawer = screen.UNSAFE_getByType(Modal);
    const link = within(drawer).getByRole("link", { name: label });
    expectTarget(link);
    fireEvent.press(link);

    await waitFor(() => expect(screen.getPathname()).toBe(target));
    expect(screen.queryByRole("heading", { name: "Menu" })).toBeNull();
  });

  test("the drawer names the selected Competition", async () => {
    const { screen, menu } = await open();
    fireEvent.press(menu);

    expect(within(screen.UNSAFE_getByType(Modal)).getByText("Urban Legends 2026")).toBeTruthy();
  });
});
