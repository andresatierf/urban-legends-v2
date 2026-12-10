import { afterEach, expect, jest, test } from "@jest/globals";
import type { TestBackend } from "@urban-legends/backend/testing";
import { act, waitFor } from "expo-router/testing-library";
import { AccessibilityInfo } from "react-native";
import { Uniwind } from "uniwind";
import { renderAt } from "./renderAt";
import { seedUser } from "./seed";

// iOS Bold Text doesn't reach custom font families, so the app steps text up one
// weight within the two (docs/design/accessibility-mobile.md#bold-text): the
// `font-regular` weight becomes semibold's, and semibold stays.

afterEach(() => {
  jest.restoreAllMocks();
});

const renderSettings = () =>
  renderAt("/settings", {
    as: "user_lia",
    seed: (t: TestBackend) => seedUser(t, "user_lia", { firstName: "Lia", locale: "en" }),
  });

function boldTextSetting(initially: boolean) {
  const listeners: ((enabled: boolean) => void)[] = [];
  jest.spyOn(AccessibilityInfo, "isBoldTextEnabled").mockResolvedValue(initially);
  jest.spyOn(AccessibilityInfo, "addEventListener").mockImplementation(((
    event: string,
    listener: (enabled: boolean) => void,
  ) => {
    if (event === "boldTextChanged") listeners.push(listener);
    // A test double: only the `remove` its callers use.
    return { remove: () => listeners.splice(listeners.indexOf(listener), 1) };
  }) as unknown as typeof AccessibilityInfo.addEventListener);
  return { change: (enabled: boolean) => listeners.forEach((listener) => listener(enabled)) };
}

const regularWeightIn = (update: jest.SpiedFunction<typeof Uniwind.updateCSSVariables>) =>
  Object.fromEntries(
    update.mock.calls.map(([theme, variables]) => [theme, variables["--weight-regular"]]),
  );

test("with Bold Text on, regular text takes the semibold weight in both themes", async () => {
  boldTextSetting(true);
  const update = jest.spyOn(Uniwind, "updateCSSVariables");
  const { screen } = await renderSettings();
  await screen.findByRole("switch", { name: "All categories" });

  await waitFor(() => expect(regularWeightIn(update)).toEqual({ light: 600, dark: 600 }));
  for (const [, variables] of update.mock.calls) {
    expect(variables).not.toHaveProperty("--weight-semibold");
  }
});

test("turning Bold Text off puts regular text back to 400", async () => {
  const setting = boldTextSetting(true);
  const update = jest.spyOn(Uniwind, "updateCSSVariables");
  const { screen } = await renderSettings();
  await screen.findByRole("switch", { name: "All categories" });
  await waitFor(() => expect(regularWeightIn(update)).toEqual({ light: 600, dark: 600 }));

  update.mockClear();
  act(() => setting.change(false));

  expect(regularWeightIn(update)).toEqual({ light: 400, dark: 400 });
});
