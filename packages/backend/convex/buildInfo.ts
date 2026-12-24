import { type BuildInfo, buildInfo } from "@urban-legends/domain";

import { RELEASE } from "./release";

// The release and environment of this deployment. Convex sets CONVEX_CLOUD_URL on every deployment.
export const backendBuildInfo = (): BuildInfo =>
  buildInfo({ sha: RELEASE, convexUrl: process.env.CONVEX_CLOUD_URL });
