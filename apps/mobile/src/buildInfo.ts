import { type BuildInfo, buildInfo } from "@urban-legends/domain";
import * as Application from "expo-application";
import Constants from "expo-constants";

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
