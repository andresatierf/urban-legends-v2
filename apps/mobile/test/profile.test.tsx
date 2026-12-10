import AsyncStorage from "@react-native-async-storage/async-storage";
import { afterEach, expect, jest, test } from "@jest/globals";
import type { TestBackend } from "@urban-legends/backend/testing";
import { ConvexError } from "convex/values";
import { act, fireEvent, waitFor } from "expo-router/testing-library";
import { Alert, type AlertButton } from "react-native";
import { Uniwind } from "uniwind";
import { renderAt } from "./renderAt";
import { seedUser } from "./seed";

afterEach(() => {
  jest.restoreAllMocks();
});

// Seeded with a locale, so the first-sign-in write never takes a faked mutation.
const seedLia =
  (fields: { timezone?: string } = {}) =>
  (t: TestBackend) =>
    seedUser(t, "user_lia", {
      firstName: "Lia",
      email: "lia@example.test",
      locale: "en",
      ...fields,
    });

const storedTimezone = (t: TestBackend) =>
  // Read outside t.run, which returns undefined as null.
  act(async () => (await t.run((ctx) => ctx.db.query("users").first()))?.timezone);

const DEVICE = "Device timezone (currently Europe/Lisbon)";

// The display timezone Profile shows, as distinct from the list entry of the same name.
const current = (element: { props: { children?: unknown } }) => element.props.children;
const selected = (element: { props: { accessibilityState?: { selected?: boolean } } }) =>
  element.props.accessibilityState?.selected === true;

test("Profile shows the User and their email", async () => {
  const { screen } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  expect(await screen.findByLabelText("Lia")).toBeTruthy();
  expect(screen.getByText("lia@example.test")).toBeTruthy();
});

test("searching for a zone and picking it stores it and shows it as the display timezone", async () => {
  const { screen, t } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  expect(current(await screen.findByTestId("timezone-current"))).toBe(DEVICE);

  fireEvent.changeText(screen.getByLabelText("Search time zones"), "Tokyo");
  fireEvent.press(await screen.findByRole("button", { name: "Asia/Tokyo" }));

  await waitFor(() => expect(current(screen.getByTestId("timezone-current"))).toBe("Asia/Tokyo"));
  expect(await storedTimezone(t)).toBe("Asia/Tokyo");
  expect(screen.getByLabelText("Search time zones").props.value).toBe("");
});

test("choosing the device timezone clears the stored zone", async () => {
  const { screen, t } = await renderAt("/profile", {
    as: "user_lia",
    seed: seedLia({ timezone: "Asia/Tokyo" }),
  });

  expect(current(await screen.findByTestId("timezone-current"))).toBe("Asia/Tokyo");

  fireEvent.press(screen.getByRole("button", { name: DEVICE }));

  await waitFor(() => expect(current(screen.getByTestId("timezone-current"))).toBe(DEVICE));
  expect(await storedTimezone(t)).toBeUndefined();
});

test("a refused zone shows the refusal and changes nothing", async () => {
  const { screen, t, mutation } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  expect(current(await screen.findByTestId("timezone-current"))).toBe(DEVICE);
  mutation.mockImplementationOnce(async () => {
    throw new ConvexError({ code: "invalidTimezone" });
  });

  fireEvent.changeText(screen.getByLabelText("Search time zones"), "tokyo");
  fireEvent.press(await screen.findByRole("button", { name: "Asia/Tokyo" }));

  expect(await screen.findByText("That isn't a valid time zone.")).toBeTruthy();
  expect(current(screen.getByTestId("timezone-current"))).toBe(DEVICE);
  expect(await storedTimezone(t)).toBeUndefined();
});

test.each([
  ["Settings", "/settings"],
  ["Switch competition", "/switch-competition"],
])("Profile links to %s", async (name, pathname) => {
  const { screen } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  fireEvent.press(await screen.findByRole("link", { name }));
  await waitFor(() => expect(screen.getPathname()).toBe(pathname));
});

test("Sign out asks first, and signs out only once confirmed", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  const { screen, signOut } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  fireEvent.press(await screen.findByRole("button", { name: "Sign out" }));

  expect(alert).toHaveBeenCalledTimes(1);
  expect(signOut).not.toHaveBeenCalled();

  const buttons = alert.mock.calls[0]![2] as AlertButton[];
  expect(buttons.find((button) => button.style === "cancel")?.text).toBe("Cancel");
  await act(async () => buttons.find((button) => button.style === "destructive")!.onPress!());
  await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
});

test("picking a theme on Settings applies it, selects it and remembers it", async () => {
  const setTheme = jest.spyOn(Uniwind, "setTheme");
  const { screen } = await renderAt("/settings", { as: "user_lia", seed: seedLia() });

  const dark = await screen.findByRole("button", { name: "Dark" });
  expect(selected(dark)).toBe(false);
  fireEvent.press(dark);

  await waitFor(() => expect(selected(screen.getByRole("button", { name: "Dark" }))).toBe(true));
  expect(selected(screen.getByRole("button", { name: "System" }))).toBe(false);
  expect(setTheme).toHaveBeenCalledWith("dark");
  expect(await AsyncStorage.getItem("theme")).toBe("dark");
});
