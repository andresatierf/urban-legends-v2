import AsyncStorage from "@react-native-async-storage/async-storage";
import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";
import { api, components } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { getFunctionName } from "convex/server";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { act, fireEvent, waitFor } from "expo-router/testing-library";
import "../src/notifications/push";
import { renderAt } from "./renderAt";
import { sentClient } from "./recordingTelemetry";
import { seedNotifications, seedSeason, seedUser, userIdOf } from "./seed";
import { findTab } from "./shell";

// The test-only setter behind Constants.expoConfig; jest-expo's manifest is `{}`,
// so there is no projectId unless a test sets one.
const constants = Constants as unknown as { __rawManifest_TEST: unknown };
const WITH_PROJECT = { extra: { eas: { projectId: "test-project" } } };
const TOKEN = "ExponentPushToken[test]";

type PermissionStatus = "granted" | "denied" | "undetermined";
const permission = (status: PermissionStatus) => ({
  status,
  granted: status === "granted",
  canAskAgain: status !== "denied",
  expires: "never",
});

const mocked = {
  getPermissionsAsync: jest.mocked(Notifications.getPermissionsAsync),
  requestPermissionsAsync: jest.mocked(Notifications.requestPermissionsAsync),
  getExpoPushTokenAsync: jest.mocked(Notifications.getExpoPushTokenAsync),
  getLastNotificationResponse: jest.mocked(Notifications.getLastNotificationResponse),
  addNotificationResponseReceivedListener: jest.mocked(
    Notifications.addNotificationResponseReceivedListener,
  ),
  clearLastNotificationResponseAsync: jest.mocked(Notifications.clearLastNotificationResponseAsync),
};

let savedManifest: unknown;

// Back to test/setup.ts's defaults. setNotificationHandler is left alone: push.ts
// calls it once, when it is first imported.
beforeEach(() => {
  savedManifest = constants.__rawManifest_TEST;
  mocked.getPermissionsAsync.mockReset().mockResolvedValue(permission("denied") as never);
  mocked.requestPermissionsAsync.mockReset().mockResolvedValue(permission("denied") as never);
  mocked.getExpoPushTokenAsync.mockReset().mockRejectedValue(new Error("no push token under Jest"));
  mocked.getLastNotificationResponse.mockReset().mockReturnValue(null);
  mocked.addNotificationResponseReceivedListener.mockReset().mockReturnValue({ remove: jest.fn() });
  mocked.clearLastNotificationResponseAsync.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  constants.__rawManifest_TEST = savedManifest;
  jest.restoreAllMocks();
});

const grant = (status: PermissionStatus = "granted") =>
  mocked.getPermissionsAsync.mockResolvedValue(permission(status) as never);

const issueToken = () =>
  mocked.getExpoPushTokenAsync.mockResolvedValue({ type: "expo", data: TOKEN });

const silenceWarnings = () => jest.spyOn(console, "warn").mockImplementation(() => {});

function tokenStatus(t: TestBackend, userId: Id<"users">) {
  return act(() =>
    t.run((ctx) =>
      ctx.runQuery(components.pushNotifications.public.getStatusForUser, {
        userId,
        logLevel: "ERROR",
      }),
    ),
  );
}

type Mutation = Awaited<ReturnType<typeof renderAt>>["mutation"];
const callsTo = (mutation: Mutation, reference: Parameters<typeof getFunctionName>[0]) =>
  mutation.mock.calls
    .map((call, index) => ({ call, index }))
    .filter(({ call: [sent] }) => getFunctionName(sent) === getFunctionName(reference));

// Waits for the app's registerPushToken to be sent and to land.
async function registered(mutation: Mutation) {
  await waitFor(() =>
    expect(callsTo(mutation, api.notifications.registerPushToken)).toHaveLength(1),
  );
  const [{ call, index }] = callsTo(mutation, api.notifications.registerPushToken);
  await act(async () => {
    await mutation.mock.results[index]!.value;
  });
  return call[1];
}

// Lets the permission chain's awaited steps run out.
const settle = () => act(async () => {});

// Seeded with a locale, so the first-sign-in write never takes a mutation.
const seedLia = (t: TestBackend) => seedUser(t, "user_lia", { firstName: "Lia", locale: "en" });

// ——— Registration ———

test("an undetermined permission is asked for once", async () => {
  grant("undetermined");
  await renderAt("/", { as: "user_lia", seed: seedLia });

  await waitFor(() => expect(mocked.requestPermissionsAsync).toHaveBeenCalledTimes(1));
  await settle();
  expect(mocked.requestPermissionsAsync).toHaveBeenCalledTimes(1);
});

test.each<PermissionStatus>(["granted", "denied"])(
  "an already %s permission is never asked for",
  async (status) => {
    silenceWarnings();
    grant(status);
    await renderAt("/", { as: "user_lia", seed: seedLia });

    await waitFor(() => expect(mocked.getPermissionsAsync).toHaveBeenCalled());
    await settle();
    expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
  },
);

test("a granted permission registers the device's token for the signed-in User", async () => {
  constants.__rawManifest_TEST = WITH_PROJECT;
  grant();
  issueToken();
  let userId: Id<"users"> | undefined;
  const { t, mutation } = await renderAt("/", {
    as: "user_lia",
    seed: async (t) => (userId = await seedLia(t)),
  });

  expect(await registered(mutation)).toEqual({ token: TOKEN, _client: sentClient });
  expect(mocked.getExpoPushTokenAsync).toHaveBeenCalledWith({ projectId: "test-project" });
  expect(await tokenStatus(t, userId!)).toEqual({ hasToken: true, paused: false });
});

test("a permission granted when asked registers the token", async () => {
  constants.__rawManifest_TEST = WITH_PROJECT;
  grant("undetermined");
  mocked.requestPermissionsAsync.mockResolvedValue(permission("granted") as never);
  issueToken();
  let userId: Id<"users"> | undefined;
  const { t, mutation } = await renderAt("/", {
    as: "user_lia",
    seed: async (t) => (userId = await seedLia(t)),
  });

  await registered(mutation);
  expect((await tokenStatus(t, userId!)).hasToken).toBe(true);
});

test("a denied permission never fetches a token", async () => {
  constants.__rawManifest_TEST = WITH_PROJECT;
  issueToken();
  let userId: Id<"users"> | undefined;
  const { t } = await renderAt("/", {
    as: "user_lia",
    seed: async (t) => (userId = await seedLia(t)),
  });

  await waitFor(() => expect(mocked.getPermissionsAsync).toHaveBeenCalled());
  await settle();
  expect(mocked.getExpoPushTokenAsync).not.toHaveBeenCalled();
  expect((await tokenStatus(t, userId!)).hasToken).toBe(false);
});

test("with no EAS projectId, it warns once, registers nothing, and Home still renders", async () => {
  const warn = silenceWarnings();
  grant();
  issueToken();
  const { screen, mutation } = await renderAt("/", {
    as: "user_2026_member",
    seed: (t) => seedSeason(t, "2026"),
  });

  expect(await screen.findByRole("heading", { name: "Urban Legends 2026" })).toBeTruthy();
  await waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
  await settle();
  expect(warn).toHaveBeenCalledTimes(1);
  expect(mocked.getExpoPushTokenAsync).not.toHaveBeenCalled();
  expect(callsTo(mutation, api.notifications.registerPushToken)).toHaveLength(0);
});

test("a token that cannot be fetched warns once and Home still renders", async () => {
  const warn = silenceWarnings();
  constants.__rawManifest_TEST = WITH_PROJECT;
  grant();
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: (t) => seedSeason(t, "2026"),
  });

  expect(await screen.findByRole("heading", { name: "Urban Legends 2026" })).toBeTruthy();
  await waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
  await settle();
  expect(warn).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
});

// ——— Sign-out ———

// Profile asks first in a sheet; its confirm is the last "Sign out".
async function confirmSignOut(screen: Awaited<ReturnType<typeof renderAt>>["screen"]) {
  fireEvent.press(await screen.findByRole("button", { name: "Sign out" }));
  await screen.findByRole("heading", { name: "Sign out?" });
  await act(async () =>
    fireEvent.press(screen.getAllByRole("button", { name: "Sign out" }).at(-1)!),
  );
}

test("signing out removes the device's token first", async () => {
  let userId: Id<"users"> | undefined;
  const { screen, t, signOut, mutation } = await renderAt("/profile", {
    as: "user_lia",
    seed: async (t) => {
      userId = await seedLia(t);
      await t
        .withIdentity({ subject: "user_lia" })
        .mutation(api.notifications.registerPushToken, { token: TOKEN });
    },
  });

  await confirmSignOut(screen);

  await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
  expect((await tokenStatus(t, userId!)).hasToken).toBe(false);
  const [removal] = callsTo(mutation, api.notifications.removePushToken);
  expect(mutation.mock.invocationCallOrder[removal!.index]).toBeLessThan(
    signOut.mock.invocationCallOrder[0]!,
  );
});

test("signing out when the token cannot be removed reports it as the User's, and still signs out", async () => {
  const { screen, signOut, mutation, telemetry } = await renderAt("/profile", {
    as: "user_lia",
    seed: seedLia,
  });

  expect(await screen.findByRole("button", { name: "Sign out" })).toBeTruthy();
  mutation.mockRejectedValueOnce(new Error("offline"));
  await confirmSignOut(screen);

  await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(telemetry.currentUser()).toBeNull());
  expect(telemetry.exceptions).toMatchObject([
    {
      user: "user_lia",
      error: { message: "offline" },
      context: { tags: { convex_function: "notifications:removePushToken" } },
    },
  ]);
  expect(telemetry.sent("function_failed")).toMatchObject([
    {
      user: "user_lia",
      properties: { function: "notifications:removePushToken", outcome: "error" },
    },
  ]);
});

test.each([
  { network: "down", offline: true },
  { network: "connected but silent", offline: false },
])(
  "signing out with the network $network does not wait for the token's removal",
  async ({ offline }) => {
    const { screen, signOut, mutation, telemetry } = await renderAt("/profile", {
      as: "user_lia",
      seed: seedLia,
      offline,
    });

    expect(await screen.findByRole("button", { name: "Sign out" })).toBeTruthy();
    mutation.mockImplementation(() => new Promise(() => {}));
    await confirmSignOut(screen);

    // Offline signs out at once; a silent connection gets the two seconds first.
    await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1), {
      timeout: offline ? 1000 : 4000,
    });
    // Never queued: it would be sent on reconnecting, by then as nobody or as the next User.
    if (offline) expect(callsTo(mutation, api.notifications.removePushToken)).toEqual([]);
    await waitFor(() => expect(telemetry.currentUser()).toBeNull());
    expect(telemetry.exceptions).toMatchObject([
      {
        user: "user_lia",
        context: { tags: { convex_function: "notifications:removePushToken" } },
      },
    ]);
    expect(telemetry.sent("function_failed")).toMatchObject([
      {
        user: "user_lia",
        properties: { function: "notifications:removePushToken", outcome: "error" },
      },
    ]);
  },
);

// ——— Tapping a push ———

type Response = Notifications.NotificationResponse;

function responseTo(
  data: Record<string, unknown>,
  actionIdentifier = Notifications.DEFAULT_ACTION_IDENTIFIER,
) {
  return {
    actionIdentifier,
    notification: {
      date: 0,
      request: {
        identifier: `push-${String(data.notificationId)}`,
        content: { title: "Title", body: "Body", data },
      },
    },
  } as unknown as Response;
}

function firstTeam(t: TestBackend, competitionId: Id<"competitions">) {
  return t.run(async (ctx) => {
    const team = await ctx.db
      .query("teams")
      .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
      .first();
    if (team === null) throw new Error("the fixture wrote no Team");
    return team._id;
  });
}

type Tapped = { notificationId: Id<"notifications">; response: Response };

/**
 * Seeds a `competitionEnded` row in `inbox`'s name and returns the push `notify`
 * would have sent for it, with the same `data`.
 */
async function seedEnded(
  t: TestBackend,
  {
    season = "2026",
    inbox = "user_2026_member",
    actionIdentifier,
  }: {
    season?: "2026" | "2025";
    inbox?: string;
    actionIdentifier?: string;
  } = {},
): Promise<Tapped> {
  const competitionId = await seedSeason(t, season);
  const teamId = await firstTeam(t, competitionId);
  const event = { kind: "competitionEnded" as const, teamId, rank: 1, teamTotal: 50 };
  const [notificationId] = await seedNotifications(t, await userIdOf(t, inbox), [
    { competitionId, event },
  ]);
  const data = { kind: event.kind, notificationId: notificationId!, competitionId, teamId };
  return { notificationId: notificationId!, response: responseTo(data, actionIdentifier) };
}

const readAtOf = (t: TestBackend, notificationId: Id<"notifications">) =>
  act(async () => (await t.run((ctx) => ctx.db.get(notificationId)))?.readAt);

/** The `push_opened` a tap on `response` sends in the selected 2026 Competition. */
const opened = ({ response }: Tapped) => {
  const { competitionId } = response.notification.request.content.data as { competitionId: string };
  return {
    event: "push_opened",
    properties: { notification_kind: "competitionEnded", competition_id: competitionId },
    user: "user_2026_member",
    competition: competitionId,
  };
};

test("a push tapped from a cold start opens its target and marks it read", async () => {
  let tapped: Tapped | undefined;
  const { screen, t, telemetry } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      tapped = await seedEnded(t);
      mocked.getLastNotificationResponse.mockReturnValue(tapped.response);
    },
  });

  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));
  await waitFor(() => expect(mocked.clearLastNotificationResponseAsync).toHaveBeenCalled());
  expect(await readAtOf(t, tapped!.notificationId)).toBeDefined();
  expect(telemetry.sent("push_opened")).toEqual([opened(tapped!)]);
});

test("a push tapped while the app is open opens its target and marks it read", async () => {
  let tapped: Tapped | undefined;
  const { screen, t, telemetry } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => (tapped = await seedEnded(t)),
  });

  expect(await screen.findByRole("heading", { name: "Urban Legends 2026" })).toBeTruthy();
  const [listener] = mocked.addNotificationResponseReceivedListener.mock.calls.at(-1)!;
  await act(async () => listener(tapped!.response));
  await act(async () => listener(tapped!.response));

  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));
  await waitFor(() => expect(mocked.clearLastNotificationResponseAsync).toHaveBeenCalled());
  expect(await readAtOf(t, tapped!.notificationId)).toBeDefined();
  // The same push handed over twice was opened once.
  expect(telemetry.sent("push_opened")).toEqual([opened(tapped!)]);
});

test("a push opens its target while markRead is still pending, as it is offline", async () => {
  let tapped: Tapped | undefined;
  const { screen, mutation } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => (tapped = await seedEnded(t)),
  });

  expect(await screen.findByRole("heading", { name: "Urban Legends 2026" })).toBeTruthy();
  mutation.mockImplementation(() => new Promise(() => {}));
  const [listener] = mocked.addNotificationResponseReceivedListener.mock.calls.at(-1)!;
  await act(async () => listener(tapped!.response));

  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));
  await waitFor(() => expect(mocked.clearLastNotificationResponseAsync).toHaveBeenCalled());
});

test("a push's custom action neither navigates nor marks it read", async () => {
  let tapped: Tapped | undefined;
  const { screen, t, telemetry } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      tapped = await seedEnded(t, { actionIdentifier: "reply" });
      mocked.getLastNotificationResponse.mockReturnValue(tapped.response);
    },
  });

  expect(await screen.findByRole("heading", { name: "Urban Legends 2026" })).toBeTruthy();
  await waitFor(() => expect(mocked.getLastNotificationResponse).toHaveBeenCalled());
  await settle();
  expect(screen.getPathname()).toBe("/");
  expect(await readAtOf(t, tapped!.notificationId)).toBeUndefined();
  expect(telemetry.sent("push_opened")).toEqual([]);
  expect(mocked.clearLastNotificationResponseAsync).not.toHaveBeenCalled();
});

test("a push from another Competition switches to it before opening its target", async () => {
  let y2025: string | undefined;
  const { screen, telemetry } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      await seedSeason(t, "2026");
      const tapped = await seedEnded(t, { season: "2025" });
      y2025 = (tapped.response.notification.request.content.data as { competitionId: string })
        .competitionId;
      mocked.getLastNotificationResponse.mockReturnValue(tapped.response);
    },
  });

  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));
  // A Spectator in 2025, so the tabs are 2025's.
  await findTab(screen, "Teams");
  expect(screen.getPathname()).toBe("/standings");
  expect(await AsyncStorage.getItem("selectedCompetition")).toBe(y2025);
  // Sent as the push's, and once switched the app is in it too.
  expect(telemetry.sent("push_opened")).toMatchObject([{ properties: { competition_id: y2025 } }]);
  expect(telemetry.currentCompetition()).toBe(y2025);
});

test("a push of a kind this build does not know opens the Inbox and is not sent", async () => {
  const { screen, telemetry } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      const competitionId = await seedSeason(t, "2026");
      const data = { kind: "Lia sent you a note", competitionId };
      mocked.getLastNotificationResponse.mockReturnValue(responseTo(data));
    },
  });

  await waitFor(() => expect(screen.getPathname()).toBe("/inbox"));
  expect(telemetry.sent("push_opened")).toEqual([]);
});

test("a push whose row markRead refuses still opens its target, and the refusal is reported", async () => {
  let tapped: Tapped | undefined;
  const { screen, t, telemetry } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      tapped = await seedEnded(t, { inbox: "user_2026_captain" });
      mocked.getLastNotificationResponse.mockReturnValue(tapped.response);
    },
  });

  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));
  await waitFor(() => expect(mocked.clearLastNotificationResponseAsync).toHaveBeenCalled());
  expect(await readAtOf(t, tapped!.notificationId)).toBeUndefined();
  expect(telemetry.sent("function_failed")).toMatchObject([
    { properties: { function: "notifications:markRead", outcome: "refused" } },
  ]);
});

test("a signed-out cold start leaves the tapped push alone", async () => {
  mocked.getLastNotificationResponse.mockReturnValue(
    responseTo({ kind: "competitionStarted", notificationId: "n1", competitionId: "c1" }),
  );
  const { screen } = await renderAt("/", { as: null });

  expect(await screen.findByText("Sign in")).toBeTruthy();
  await settle();
  expect(mocked.getLastNotificationResponse).not.toHaveBeenCalled();
  expect(mocked.clearLastNotificationResponseAsync).not.toHaveBeenCalled();
});

// ——— While open ———

test("a push arriving in the foreground shows as a banner and in the list, silently", async () => {
  const [handler] = jest.mocked(Notifications.setNotificationHandler).mock.calls[0]!;

  await expect(handler!.handleNotification({} as Notifications.Notification)).resolves.toEqual({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  });
});
