import { type BuildInfo, buildInfo, type ClientPlatform } from "@urban-legends/domain";
import * as Application from "expo-application";
import Constants from "expo-constants";
import { Platform } from "react-native";

type MobileBuildInfo = BuildInfo & {
  // The store build number, for Sentry's `dist`, and the version users see. Null without a native app.
  buildNumber: string | null;
  appVersion: string | null;
};

// This build's release and environment. app.config.ts bakes in the commit, on EAS cloud builds only.
export const mobileBuildInfo: MobileBuildInfo = {
  ...buildInfo({
    sha: Constants.expoConfig?.extra?.["releaseSha"] as string | undefined,
    // Static `process.env.EXPO_PUBLIC_*` access: Expo inlines only that exact form.
    convexUrl: process.env.EXPO_PUBLIC_CONVEX_URL,
  }),
  buildNumber: Application.nativeBuildVersion,
  appVersion: Application.nativeApplicationVersion,
};

/** The platform every event, error and call from this app names. */
export const mobilePlatform = (): ClientPlatform => (Platform.OS === "android" ? "android" : "ios");
