import AsyncStorage from "@react-native-async-storage/async-storage";
import { expect, test } from "@jest/globals";
import type { TestBackend } from "@urban-legends/backend/testing";
import { renderAt } from "./renderAt";

// Its own file: Paraglide's locale global outlives a test.

const seedRita = (locale?: "pt") => (t: TestBackend) =>
  t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_pt",
      firstName: "Rita",
      clerkUpdatedAt: 1,
      updatedAt: 1,
      ...(locale !== undefined && { locale }),
    }),
  );

test("a user whose stored locale is pt sees the app in pt, and the mirror remembers it", async () => {
  const { screen } = await renderAt("/", { as: "user_pt", seed: seedRita("pt") });

  expect(await screen.findByText("Nenhuma competição aberta")).toBeTruthy();
  expect(await AsyncStorage.getItem("locale")).toBe("pt");
});

test("a user with no stored locale keeps the device's, and the mirror stays unset", async () => {
  const { screen } = await renderAt("/", { as: "user_pt", seed: seedRita() });

  expect(await screen.findByText("No competition open")).toBeTruthy();
  expect(await AsyncStorage.getItem("locale")).toBeNull();
});
