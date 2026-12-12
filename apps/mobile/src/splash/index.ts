import * as SplashScreen from "expo-splash-screen";
import { createSplashGate } from "./gate";

// The only place the splash is held or hidden. Each provider that restores state
// before the first visible frame takes a hold at module scope, so every hold exists
// before any effect runs, and releases it once its restored value has been committed.
SplashScreen.preventAutoHideAsync().catch(() => {});

const gate = createSplashGate(() => {
  SplashScreen.hideAsync().catch(() => {});
});

export const holdSplash = () => gate.hold();
