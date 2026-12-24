import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  type ComponentType,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { I18nProvider } from "../i18n/I18nProvider";
import { holdSplash } from "../splash";
import type { MobileTelemetry } from "../telemetry/telemetry";
import { TelemetryProvider } from "../telemetry/TelemetryProvider";
import { ThemeProvider } from "../theme/ThemeProvider";
import { useSessionAuth } from "./session";

// Hold the splash until Clerk has loaded its stored session, so a signed-in cold
// start never flashes Sign in. The navigator still renders underneath.
const releaseSplash = holdSplash();

const MarkAccountDeletedContext = createContext<(() => void) | null>(null);

/** Sends the navigator to account-deleted; the (app) gate calls it before `signOut()`. */
export function useMarkAccountDeleted(): () => void {
  const value = useContext(MarkAccountDeletedContext);
  if (value === null) throw new Error("useMarkAccountDeleted must be used inside <RootLayout>");
  return value;
}

/**
 * The app's root: session providers outside theme and i18n, so I18nProvider's
 * remount on a locale change rebuilds only the navigator. Production passes Clerk
 * and Convex and the real telemetry (src/app/_layout.tsx); screen tests pass the
 * same session providers over convex-test and a recording telemetry.
 */
export function RootLayout({
  Providers,
  telemetry,
}: {
  Providers: ComponentType<{ children: ReactNode }>;
  telemetry: MobileTelemetry;
}) {
  return (
    <Providers>
      <TelemetryProvider telemetry={telemetry}>
        <ThemeProvider>
          <I18nProvider>
            <RootNavigator />
          </I18nProvider>
        </ThemeProvider>
      </TelemetryProvider>
    </Providers>
  );
}

// Always a navigator, even before Clerk loads: guards pick the screen, never a Redirect.
function RootNavigator() {
  const { isLoaded, isSignedIn } = useSessionAuth();
  // In memory, not `!isSignedIn`: once signOut() lands, a guard on that would send
  // the User to sign-in, the first screen it allows, instead of here.
  const [accountDeleted, setAccountDeleted] = useState(false);
  const markAccountDeleted = useCallback(() => setAccountDeleted(true), []);

  useEffect(() => {
    if (isLoaded) releaseSplash();
  }, [isLoaded]);

  return (
    <MarkAccountDeletedContext.Provider value={markAccountDeleted}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isSignedIn === true && !accountDeleted}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={isSignedIn !== true && !accountDeleted}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
        <Stack.Protected guard={accountDeleted}>
          <Stack.Screen name="account-deleted" />
        </Stack.Protected>
      </Stack>
      <StatusBar style="auto" />
    </MarkAccountDeletedContext.Provider>
  );
}
