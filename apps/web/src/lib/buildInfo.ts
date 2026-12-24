import { type BuildInfo, buildInfo } from "@urban-legends/domain";

// This build's release and environment. vite.config.ts bakes in RELEASE_SHA, in CI only.
export const webBuildInfo: BuildInfo = buildInfo({
  sha: import.meta.env.RELEASE_SHA as string | undefined,
  convexUrl: import.meta.env.VITE_CONVEX_URL as string | undefined,
});
