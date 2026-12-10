import { afterEach, expect, jest, test } from "@jest/globals";
import type { TestBackend } from "@urban-legends/backend/testing";
import { ConvexError } from "convex/values";
import * as Notifications from "expo-notifications";
import { act, fireEvent, waitFor } from "expo-router/testing-library";
import { Linking } from "react-native";
import { renderAt } from "./renderAt";
import { seedUser } from "./seed";

afterEach(() => {
  jest.restoreAllMocks();
});

const SWITCHES = ["All categories", "Team", "Review", "Competition", "Roles"];
const DENIED = "Push notifications are off in your phone's system settings.";
const OPEN_SETTINGS = "Open system settings";

// Seeded with a locale, so the first-sign-in write never takes a faked mutation.
const seedLia = (t: TestBackend) => seedUser(t, "user_lia", { firstName: "Lia", locale: "en" });

const renderSettings = (seed: (t: TestBackend) => Promise<unknown> = seedLia) =>
  renderAt("/settings", { as: "user_lia", seed });

// Read outside t.run, which returns undefined as null.
const storedCategories = (t: TestBackend) =>
  act(
    async () => (await t.run((ctx) => ctx.db.query("notificationPreferences").first()))?.categories,
  );

const permission = (status: Notifications.PermissionStatus) =>
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValue({
    status,
    granted: status === Notifications.PermissionStatus.GRANTED,
    canAskAgain: true,
    expires: "never",
  });

type Screen = Awaited<ReturnType<typeof renderSettings>>["screen"];
const values = (screen: Screen) =>
  SWITCHES.map((name) => screen.getByRole("switch", { name }).props.value);

test("every switch is on while no preferences are stored", async () => {
  const { screen } = await renderSettings();

  await screen.findByRole("switch", { name: "All categories" });
  expect(values(screen)).toEqual([true, true, true, true, true]);
});

test("switching a Category off stores only that Category", async () => {
  const { screen, t } = await renderSettings();

  fireEvent(await screen.findByRole("switch", { name: "Team" }), "valueChange", false);

  await waitFor(() => expect(values(screen)).toEqual([false, false, true, true, true]));
  expect(await storedCategories(t)).toEqual({ team: { push: false } });
});

test("switching All categories off stores every Category off", async () => {
  const { screen, t } = await renderSettings();

  fireEvent(await screen.findByRole("switch", { name: "All categories" }), "valueChange", false);

  await waitFor(() => expect(values(screen)).toEqual([false, false, false, false, false]));
  expect(await storedCategories(t)).toEqual({
    team: { push: false },
    review: { push: false },
    competition: { push: false },
    roles: { push: false },
  });
});

test("with one Category off, All categories starts off and switching it on turns every Category on", async () => {
  const { screen, t } = await renderSettings(async (t) => {
    const userId = await seedLia(t);
    await t.run((ctx) =>
      ctx.db.insert("notificationPreferences", {
        userId,
        categories: { review: { push: false } },
        updatedAt: 1,
      }),
    );
  });

  await waitFor(() => expect(values(screen)).toEqual([false, true, false, true, true]));
  fireEvent(screen.getByRole("switch", { name: "All categories" }), "valueChange", true);

  await waitFor(() => expect(values(screen)).toEqual([true, true, true, true, true]));
  expect(await storedCategories(t)).toEqual({
    team: { push: true },
    review: { push: true },
    competition: { push: true },
    roles: { push: true },
  });
});

test("when the system has denied push, Settings says so, links to the system settings and keeps the switches editable", async () => {
  permission(Notifications.PermissionStatus.DENIED);
  const openSettings = jest.spyOn(Linking, "openSettings").mockResolvedValue(undefined);
  const { screen, t } = await renderSettings();

  expect(await screen.findByText(DENIED)).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: OPEN_SETTINGS }));
  expect(openSettings).toHaveBeenCalledTimes(1);

  fireEvent(screen.getByRole("switch", { name: "Roles" }), "valueChange", false);
  await waitFor(() =>
    expect(screen.getByRole("switch", { name: "Roles" }).props.value).toBe(false),
  );
  expect(await storedCategories(t)).toEqual({ roles: { push: false } });
});

test.each([Notifications.PermissionStatus.GRANTED, Notifications.PermissionStatus.UNDETERMINED])(
  "when the system permission is %s, Settings shows no denied line",
  async (status) => {
    permission(status);
    const { screen } = await renderSettings();

    await screen.findByRole("switch", { name: "Team" });
    await act(async () => {});
    expect(Notifications.getPermissionsAsync).toHaveBeenCalled();
    expect(screen.queryByText(DENIED)).toBeNull();
    expect(screen.queryByRole("button", { name: OPEN_SETTINGS })).toBeNull();
  },
);

test("a refused save shows the refusal and leaves the switch where the server has it", async () => {
  const { screen, t, mutation } = await renderSettings();

  const team = await screen.findByRole("switch", { name: "Team" });
  mutation.mockImplementationOnce(async () => {
    throw new ConvexError({ code: "forbidden" });
  });
  fireEvent(team, "valueChange", false);

  expect(await screen.findByText("You're not allowed to do that.")).toBeTruthy();
  expect(screen.getByRole("switch", { name: "Team" }).props.value).toBe(true);
  expect(await storedCategories(t)).toBeUndefined();
});
