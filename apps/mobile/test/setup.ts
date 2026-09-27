import AsyncStorage from "@react-native-async-storage/async-storage";
import { afterEach, beforeEach, jest } from "@jest/globals";
import * as Notifications from "expo-notifications";

// Screens never render Clerk: production passes its `useAuth` in through
// SessionProviders, and tests pass a fake. The sign-in route still imports these
// hooks, and every route file is required when the router loads.
jest.mock("@clerk/expo", () => ({
  useSignIn: () => ({ signIn: {}, errors: {}, fetchStatus: "idle" }),
  useSignUp: () => ({ signUp: {}, errors: {}, fetchStatus: "idle" }),
  isClerkAPIResponseError: () => false,
}));

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

// Each test starts with no locale or theme mirror, whatever the last one stored.
afterEach(() => AsyncStorage.clear());

// A fixed English device in Lisbon, so only a stored locale can switch a screen to pt.
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageTag: "en-US" }],
  getCalendars: () => [{ timeZone: "Europe/Lisbon" }],
}));

// Permission denied and no tapped notification, so no screen test registers a
// token or routes a push unless it asks to; test/push.test.tsx overrides these.
// Every route file is required when the router loads. The implementations are
// set per test, since a jest.restoreAllMocks() in any test file can wipe one
// given in the factory.
jest.mock("expo-notifications", () => ({
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getExpoPushTokenAsync: jest.fn(),
  getLastNotificationResponse: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(),
  clearLastNotificationResponseAsync: jest.fn(),
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  PermissionStatus: jest.requireActual<typeof import("expo")>("expo").PermissionStatus,
  DEFAULT_ACTION_IDENTIFIER: "expo.modules.notifications.actions.DEFAULT",
  AndroidImportance: { DEFAULT: 3 },
}));
beforeEach(() => {
  const denied = {
    status: Notifications.PermissionStatus.DENIED,
    granted: false,
    canAskAgain: false,
    expires: "never" as const,
  };
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValue(denied);
  jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValue(denied);
  jest.mocked(Notifications.getExpoPushTokenAsync).mockRejectedValue(new Error("no push token under Jest"));
  jest.mocked(Notifications.getLastNotificationResponse).mockReturnValue(null);
  jest.mocked(Notifications.addNotificationResponseReceivedListener).mockReturnValue({ remove: jest.fn() });
  jest.mocked(Notifications.clearLastNotificationResponseAsync).mockResolvedValue(undefined);
  jest.mocked(Notifications.setNotificationChannelAsync).mockResolvedValue(null);
});

// Node defines navigator.languages and Hermes does not. Paraglide's strategy tries it
// before its global, so left in place it would pin every screen to Node's language.
Object.defineProperty(globalThis.navigator, "languages", { value: undefined, configurable: true });

// Where the role-holder line on Home sends its link.
process.env.EXPO_PUBLIC_WEB_URL = "https://web.test";
