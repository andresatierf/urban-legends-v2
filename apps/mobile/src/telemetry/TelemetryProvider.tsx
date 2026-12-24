import { useGlobalSearchParams, useSegments } from "expo-router";
import { createContext, type ReactNode, useContext, useEffect } from "react";
import { useSessionAuth } from "../session/session";
import { screenView } from "./screenView";
import type { MobileTelemetry } from "./telemetry";

const TelemetryContext = createContext<MobileTelemetry | null>(null);

export function useTelemetry(): MobileTelemetry {
  const telemetry = useContext(TelemetryContext);
  if (telemetry === null) throw new Error("useTelemetry must be used inside <TelemetryProvider>");
  return telemetry;
}

/**
 * Hands the app its telemetry port, keeps it on the signed-in User (the Clerk id, nothing else) and
 * sends each screen they view. Nothing is sent while signed out. It sits outside I18nProvider, whose
 * remount on a locale change would otherwise count the screen again.
 */
export function TelemetryProvider({
  telemetry,
  children,
}: {
  telemetry: MobileTelemetry;
  children: ReactNode;
}) {
  const { isLoaded, isSignedIn, userId } = useSessionAuth();
  const user = isSignedIn === true ? userId : null;

  // Before the screen effect, so the first screen is already the User's.
  useEffect(() => {
    if (!isLoaded) return;
    // Also on a signed-out start: the session may have ended while the app was closed.
    if (user == null) telemetry.reset();
    else telemetry.identify(user);
  }, [telemetry, isLoaded, user]);

  // As text, so a re-render on the same screen is the same view.
  const view = JSON.stringify(screenView(useSegments(), useGlobalSearchParams()));
  useEffect(() => {
    if (user != null) telemetry.capture("$screen", JSON.parse(view));
  }, [telemetry, user, view]);

  return <TelemetryContext.Provider value={telemetry}>{children}</TelemetryContext.Provider>;
}
