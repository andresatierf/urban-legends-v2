import AsyncStorage from "@react-native-async-storage/async-storage";
import { afterEach, expect, jest, test } from "@jest/globals";
import type { TestBackend } from "@urban-legends/backend/testing";
import { ConvexError } from "convex/values";
import { act, fireEvent, waitFor } from "expo-router/testing-library";
import { Uniwind } from "uniwind";
import { expectTarget } from "./a11y";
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

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

// The display timezone Profile shows: the one checked radio among the zones.
const current = (screen: Screen) =>
  screen.getAllByRole("radio").find((radio) => checked(radio))?.props.accessibilityLabel;
const checked = (element: { props: { accessibilityState?: { checked?: boolean | "mixed" } } }) =>
  element.props.accessibilityState?.checked === true;

test("Profile shows the User and their email", async () => {
  const { screen } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  expect(await screen.findByLabelText("Lia")).toBeTruthy();
  expect(screen.getByText("lia@example.test")).toBeTruthy();
});

test("searching for a zone and picking it stores it and shows it as the display timezone", async () => {
  const { screen, t } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  expect((await screen.findByLabelText("Display timezone")).props.role).toBe("radiogroup");
  expect(current(screen)).toBe(DEVICE);

  fireEvent.changeText(screen.getByLabelText("Search time zones"), "Tokyo");
  const tokyo = await screen.findByRole("radio", { name: "Asia/Tokyo" });
  expectTarget(tokyo);
  fireEvent.press(tokyo);

  await waitFor(() => expect(current(screen)).toBe("Asia/Tokyo"));
  expect(await storedTimezone(t)).toBe("Asia/Tokyo");
  expect(screen.getByLabelText("Search time zones").props.value).toBe("");
});

test("choosing the device timezone clears the stored zone", async () => {
  const { screen, t } = await renderAt("/profile", {
    as: "user_lia",
    seed: seedLia({ timezone: "Asia/Tokyo" }),
  });

  await waitFor(() => expect(current(screen)).toBe("Asia/Tokyo"));

  fireEvent.press(screen.getByRole("radio", { name: DEVICE }));

  await waitFor(() => expect(current(screen)).toBe(DEVICE));
  expect(await storedTimezone(t)).toBeUndefined();
});

test("a refused zone shows the refusal and changes nothing", async () => {
  const { screen, t, mutation } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  await waitFor(() => expect(current(screen)).toBe(DEVICE));
  mutation.mockImplementationOnce(async () => {
    throw new ConvexError({ code: "invalidTimezone" });
  });

  fireEvent.changeText(screen.getByLabelText("Search time zones"), "tokyo");
  fireEvent.press(await screen.findByRole("radio", { name: "Asia/Tokyo" }));

  expect(await screen.findByText("That isn't a valid time zone.")).toBeTruthy();
  expect(current(screen)).toBe(DEVICE);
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

test("Sign out asks first in a sheet, and Cancel signs nobody out", async () => {
  const { screen, signOut } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  fireEvent.press(await screen.findByRole("button", { name: "Sign out" }));

  expect(await screen.findByRole("heading", { name: "Sign out?" })).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Sign out?" })).toBeNull());
  expect(signOut).not.toHaveBeenCalled();
});

test("Sign out signs out once confirmed", async () => {
  const { screen, signOut } = await renderAt("/profile", { as: "user_lia", seed: seedLia() });

  fireEvent.press(await screen.findByRole("button", { name: "Sign out" }));
  await screen.findByRole("heading", { name: "Sign out?" });
  // The sheet's confirm is the last "Sign out": the one that opened it sits underneath.
  fireEvent.press(screen.getAllByRole("button", { name: "Sign out" }).at(-1)!);

  await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
});

test("picking a theme on Settings applies it, selects it and remembers it", async () => {
  const setTheme = jest.spyOn(Uniwind, "setTheme");
  const { screen } = await renderAt("/settings", { as: "user_lia", seed: seedLia() });

  expect((await screen.findByLabelText("Theme")).props.role).toBe("radiogroup");
  const dark = screen.getByRole("radio", { name: "Dark" });
  expectTarget(dark);
  expect(checked(dark)).toBe(false);
  fireEvent.press(dark);

  await waitFor(() => expect(checked(screen.getByRole("radio", { name: "Dark" }))).toBe(true));
  expect(checked(screen.getByRole("radio", { name: "System" }))).toBe(false);
  expect(setTheme).toHaveBeenCalledWith("dark");
  expect(await AsyncStorage.getItem("theme")).toBe("dark");
});
