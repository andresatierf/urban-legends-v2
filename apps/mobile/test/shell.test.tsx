import AsyncStorage from "@react-native-async-storage/async-storage";
import { describe, expect, jest, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { router } from "expo-router";
import { act, fireEvent, waitFor } from "expo-router/testing-library";
import { Linking } from "react-native";
import { renderAt } from "./renderAt";
import { grantAdmin, grantReviewer, remember, seedSeason, seedUser } from "./seed";

// Seeds 2026 before 2025, so listForViewer (newest first) lists 2025 first.
async function seedBoth(t: TestBackend, status: "active" | "registration" = "active") {
  const y2026 = await seedSeason(t, "2026", status);
  const y2025 = await seedSeason(t, "2025", status);
  return { y2026, y2025 };
}

const homeHeader = (screen: Awaited<ReturnType<typeof renderAt>>["screen"], name: string) =>
  screen.findByRole("header", { name });

test("Home opens on the remembered Competition while it is still visible", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      const { y2025 } = await seedBoth(t);
      await remember(y2025);
    },
  });

  expect(await homeHeader(screen, "Urban Legends 2025")).toBeTruthy();
});

test("with nothing remembered, Home opens on the Competition the User plays in, though another is listed first", async () => {
  const { screen } = await renderAt("/", { as: "user_2026_member", seed: (t) => seedBoth(t) });

  expect(await homeHeader(screen, "Urban Legends 2026")).toBeTruthy();
});

test("a Spectator opens on the Registration that opened most recently", async () => {
  const { screen } = await renderAt("/", {
    as: "user_fresh",
    seed: async (t) => {
      await seedBoth(t, "registration");
      await seedUser(t, "user_fresh");
    },
  });

  expect(await homeHeader(screen, "Urban Legends 2026")).toBeTruthy();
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

    expect(await screen.findByRole("header", { name: "No competition open" })).toBeTruthy();
    expect(screen.queryByTestId("tab-home")).toBeNull();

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

const PLAYER_TABS = ["tab-home", "tab-entries", "tab-missions", "tab-team", "tab-standings"];
const SPECTATOR_TABS = ["tab-home", "tab-missions", "tab-teams", "tab-standings"];
const ALL_TABS = [
  "tab-home",
  "tab-entries",
  "tab-missions",
  "tab-team",
  "tab-teams",
  "tab-standings",
];

function expectTabs(screen: Awaited<ReturnType<typeof renderAt>>["screen"], shown: string[]) {
  for (const testID of ALL_TABS) {
    if (shown.includes(testID)) expect(screen.queryByTestId(testID)).not.toBeNull();
    else expect(screen.queryByTestId(testID)).toBeNull();
  }
}

test("a Spectator gets Teams but not Entries or My Team", async () => {
  const { screen } = await renderAt("/", {
    as: "user_fresh",
    seed: async (t) => {
      await seedSeason(t, "2026", "registration");
      await seedUser(t, "user_fresh");
    },
  });

  await waitFor(() => expect(screen.queryByTestId("tab-teams")).not.toBeNull());
  expectTabs(screen, SPECTATOR_TABS);
});

test("a Player gets Entries and My Team but not Teams", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: (t) => seedSeason(t, "2026"),
  });

  await waitFor(() => expect(screen.queryByTestId("tab-entries")).not.toBeNull());
  expectTabs(screen, PLAYER_TABS);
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

  fireEvent.press(await screen.findByTestId("tab-standings"));
  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));
  expectTabs(screen, SPECTATOR_TABS);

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

  await waitFor(() => expect(screen.queryByTestId("tab-entries")).not.toBeNull());
  expectTabs(screen, PLAYER_TABS);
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

  expect(await homeHeader(screen, "Urban Legends 2026")).toBeTruthy();
  fireEvent.press(screen.getByTestId("tab-standings"));
  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));

  fireEvent.press(screen.getByRole("link", { name: "Profile" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/profile"));
  fireEvent.press(await screen.findByRole("link", { name: "Switch competition" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/switch-competition"));
  fireEvent.press(await screen.findByRole("button", { name: /^Urban Legends 2025/ }));

  expect(await homeHeader(screen, "Urban Legends 2025")).toBeTruthy();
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
    fireEvent.press(await screen.findByRole("button", { name: new RegExp(`^${name}`) }));

    expect(await homeHeader(screen, name)).toBeTruthy();
    expect(screen.getPathname()).toBe("/");
    expect(screen.getByTestId("tab-home")).toBeTruthy();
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

  fireEvent.press(await screen.findByRole("button", { name: /^Urban Legends 2025/ }));

  expect(await homeHeader(screen, "Urban Legends 2025")).toBeTruthy();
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
  expect(await screen.findByRole("header", { name: "Past" })).toBeTruthy();
  expect(screen.getByRole("button", { name: /^Urban Legends 2025/ })).toBeTruthy();
  expect(screen.queryByText("Urban Legends 2026")).toBeNull();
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

    expect(await homeHeader(screen, "Urban Legends 2026")).toBeTruthy();
    await waitFor(() => expect(screen.queryByTestId("tab-entries")).not.toBeNull());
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
