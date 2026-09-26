import AsyncStorage from "@react-native-async-storage/async-storage";
import { afterEach, jest } from "@jest/globals";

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

// Node defines navigator.languages and Hermes does not. Paraglide's strategy tries it
// before its global, so left in place it would pin every screen to Node's language.
Object.defineProperty(globalThis.navigator, "languages", { value: undefined, configurable: true });

// Where the role-holder line on Home sends its link.
process.env.EXPO_PUBLIC_WEB_URL = "https://web.test";
