import AsyncStorage from "@react-native-async-storage/async-storage";
import { expect, jest, test } from "@jest/globals";
import { api } from "@urban-legends/backend/api";
import type { TestBackend } from "@urban-legends/backend/testing";
import { getFunctionName } from "convex/server";
import { ConvexError } from "convex/values";
import { act, fireEvent, waitFor } from "expo-router/testing-library";
import { renderAt } from "./renderAt";
import { sentClient } from "./recordingTelemetry";
import { seedUser } from "./seed";

// Its own file: Paraglide's locale global outlives a test.

const seedRita = (locale?: "en" | "pt") => (t: TestBackend) =>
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

type Rendered = Awaited<ReturnType<typeof renderAt>>;

const updateProfileArgs = (mutation: Rendered["mutation"]) =>
  mutation.mock.calls
    .filter(
      ([reference]) => getFunctionName(reference) === getFunctionName(api.users.updateProfile),
    )
    .map(([, args]) => args);

const storedLocale = (t: TestBackend) =>
  // Read outside t.run, which returns undefined as null.
  act(async () => (await t.run((ctx) => ctx.db.query("users").first()))?.locale);

const checked = (element: { props: { accessibilityState?: { checked?: boolean | "mixed" } } }) =>
  element.props.accessibilityState?.checked === true;

test("a language picked on Settings applies only once it is saved, and Settings stays open", async () => {
  const { screen, t, releaseMutations } = await renderAt("/settings", {
    as: "user_pt",
    seed: seedRita("en"),
    holdMutations: true,
  });

  fireEvent.press(await screen.findByRole("radio", { name: "Português" }));

  expect(screen.getByText("Language")).toBeTruthy();
  expect(await AsyncStorage.getItem("locale")).toBeNull();

  await act(async () => releaseMutations());

  expect(await screen.findByText("Idioma")).toBeTruthy();
  expect(await storedLocale(t)).toBe("pt");
  expect(await AsyncStorage.getItem("locale")).toBe("pt");
  expect(screen.getPathname()).toBe("/settings");
});

test("a refused language shows the refusal under the control and leaves the language as it was", async () => {
  const { screen, t, mutation } = await renderAt("/settings", {
    as: "user_pt",
    seed: seedRita("en"),
  });

  const portuguese = await screen.findByRole("radio", { name: "Português" });
  mutation.mockImplementationOnce(async () => {
    throw new ConvexError({ code: "forbidden" });
  });
  fireEvent.press(portuguese);

  expect(await screen.findByText("You're not allowed to do that.")).toBeTruthy();
  expect(screen.getByText("Language")).toBeTruthy();
  expect(checked(screen.getByRole("radio", { name: "English" }))).toBe(true);
  expect(checked(screen.getByRole("radio", { name: "Português" }))).toBe(false);
  expect(await storedLocale(t)).toBe("en");
  expect(await AsyncStorage.getItem("locale")).toBeNull();
});

test("a first sign-in on an en device stores en as the User's locale, once", async () => {
  const { screen, t, mutation } = await renderAt("/", {
    as: "user_new",
    seed: (t) => seedUser(t, "user_new"),
  });

  expect(await screen.findByText("No competition open")).toBeTruthy();
  await waitFor(() =>
    expect(updateProfileArgs(mutation)).toEqual([{ locale: "en", _client: sentClient }]),
  );
  await waitFor(async () => expect(await storedLocale(t)).toBe("en"));

  // The viewer now carries the locale; its re-render must not write again.
  await act(() => t.run((ctx) => ctx.db.query("users").collect()));
  expect(updateProfileArgs(mutation)).toEqual([{ locale: "en", _client: sentClient }]);
});

test("a first sign-in stores the mirrored pt, never the device's en, however late the mirror is read", async () => {
  await AsyncStorage.setItem("locale", "pt");
  // The mirror answers only after the User has loaded, as a slow disk would. The
  // storage mock's getItem is already a jest.fn, so wrap its own implementation.
  const getItem = jest.mocked(AsyncStorage.getItem);
  const read = getItem.getMockImplementation()!;
  getItem.mockImplementation(async (key, callback) => {
    if (key === "locale") await new Promise((resolve) => setTimeout(resolve, 200));
    return read(key, callback);
  });
  const { screen, t, mutation } = await renderAt("/", {
    as: "user_new",
    seed: (t) => seedUser(t, "user_new"),
  });

  expect(await screen.findByText("Nenhuma competição aberta")).toBeTruthy();
  await waitFor(async () => expect(await storedLocale(t)).toBe("pt"));
  expect(updateProfileArgs(mutation)).toEqual([{ locale: "pt", _client: sentClient }]);
  getItem.mockImplementation(read);
});

test("a User who already has a locale sends no locale write on sign-in", async () => {
  const { screen, t, mutation } = await renderAt("/", { as: "user_pt", seed: seedRita("en") });

  expect(await screen.findByText("No competition open")).toBeTruthy();
  await act(() => t.run((ctx) => ctx.db.query("users").collect()));
  expect(updateProfileArgs(mutation)).toEqual([]);
});
