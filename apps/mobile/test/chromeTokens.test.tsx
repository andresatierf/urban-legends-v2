import { expect, jest, test } from "@jest/globals";
import type { TestBackend } from "@urban-legends/backend/testing";
import { within } from "expo-router/testing-library";
import { StyleSheet, Switch as NativeSwitch, Text } from "react-native";
import { renderAt } from "./renderAt";
import { nameUser, remember, seedSeason, seedUser } from "./seed";

// Native colour props can't take classes, so they read tokens through Uniwind's
// `useCSSVariable` (docs/design/tokens.md#per-app). Uniwind has no stylesheet under
// Jest, so each token stands in as its own name: a prop holding `token(--primary)`
// was read from `--primary`, not hand-written or left to the platform default.
jest.mock("uniwind", () => {
  const actual = jest.requireActual<typeof import("uniwind")>("uniwind");
  return {
    ...actual,
    useCSSVariable: (names: string | string[]) =>
      Array.isArray(names) ? names.map((name) => `token(${name})`) : `token(${names})`,
  };
});

test("every Switch takes its track and thumb tints from the tokens", async () => {
  const { screen } = await renderAt("/settings", {
    as: "user_lia",
    seed: (t: TestBackend) => seedUser(t, "user_lia", { firstName: "Lia", locale: "en" }),
  });
  await screen.findByRole("switch", { name: "All categories" });

  const switches = screen.UNSAFE_getAllByType(NativeSwitch);
  expect(switches.length).toBeGreaterThan(0);
  for (const control of switches) {
    expect(control.props).toMatchObject({
      trackColor: { false: "token(--input)", true: "token(--primary)" },
      ios_backgroundColor: "token(--input)",
      thumbColor: "token(--primary-foreground)",
    });
  }
});

test("the tab bar tints the active tab with the accent and the others with muted text", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t: TestBackend) => {
      const competitionId = await seedSeason(t, "2026");
      await nameUser(t, "user_2026_member", "Morgan");
      await remember(competitionId);
    },
  });

  const colourOf = (testID: string) =>
    StyleSheet.flatten(within(screen.getByTestId(testID)).UNSAFE_getByType(Text).props.style).color;
  await screen.findByTestId("tab-home");
  expect(colourOf("tab-home")).toBe("token(--primary)");
  expect(colourOf("tab-standings")).toBe("token(--muted-foreground)");
});
