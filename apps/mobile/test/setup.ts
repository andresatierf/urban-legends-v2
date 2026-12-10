import AsyncStorage from "@react-native-async-storage/async-storage";
import { afterEach, beforeEach, jest } from "@jest/globals";
import * as Notifications from "expo-notifications";
import { announce } from "../src/a11y/announce";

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

// announce() is a mock in every test, so a screen test asserts what it spoke with
// expectAnnounced (test/a11y.ts) instead of reaching into AccessibilityInfo.
jest.mock("../src/a11y/announce", () => ({ announce: jest.fn() }));
beforeEach(() => {
  jest.mocked(announce).mockClear();
});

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
  jest
    .mocked(Notifications.getExpoPushTokenAsync)
    .mockRejectedValue(new Error("no push token under Jest"));
  jest.mocked(Notifications.getLastNotificationResponse).mockReturnValue(null);
  jest
    .mocked(Notifications.addNotificationResponseReceivedListener)
    .mockReturnValue({ remove: jest.fn() });
  jest.mocked(Notifications.clearLastNotificationResponseAsync).mockResolvedValue(undefined);
  jest.mocked(Notifications.setNotificationChannelAsync).mockResolvedValue(null);
});

// The camera and library hand back nothing until a test says what was picked,
// and the camera is allowed. Implementations are set per test, as above.
jest.mock("expo-image-picker", () => ({
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
}));
beforeEach(() => {
  const ImagePicker = jest.requireMock<typeof import("expo-image-picker")>("expo-image-picker");
  jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue({ canceled: true, assets: null });
  jest
    .mocked(ImagePicker.launchImageLibraryAsync)
    .mockResolvedValue({ canceled: true, assets: null });
  jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValue({
    status: Notifications.PermissionStatus.GRANTED,
    granted: true,
    canAskAgain: true,
    expires: "never",
  });
});

// Screen tests mock src/entries/uploadImage itself, so nothing is ever resized;
// this keeps the native module from loading if a route imports it anyway.
jest.mock("expo-image-manipulator", () => ({
  ImageManipulator: { manipulate: jest.fn() },
  SaveFormat: { JPEG: "jpeg", PNG: "png", WEBP: "webp" },
}));

// The native date picker as a plain View: a test fires its `valueChange` with
// the picked Date, or `dismiss`, as the platform dialog would.
jest.mock("@react-native-community/datetimepicker", () => {
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: (props: { mode?: string; testID?: string }) =>
      createElement(View, {
        ...props,
        testID: props.testID ?? `date-picker-${props.mode ?? "date"}`,
      }),
  };
});

// Node defines navigator.languages and Hermes does not. Paraglide's strategy tries it
// before its global, so left in place it would pin every screen to Node's language.
Object.defineProperty(globalThis.navigator, "languages", { value: undefined, configurable: true });

// Where the role-holder line on Home sends its link.
process.env.EXPO_PUBLIC_WEB_URL = "https://web.test";
