// Runs in EAS's post-install hook. Names the release and dist the native build steps upload source maps
// under, which must be the ones the app reports (src/buildInfo.ts): Sentry's defaults use the app
// version instead, and on iOS a release set alone drops the dist.
import { execFileSync } from "node:child_process";
import { buildInfo } from "@urban-legends/domain";

const env = process.env;

function required(value: string | undefined, name: string): string {
  if (value) return value;
  console.error(`Cannot upload source maps to Sentry: this build has no ${name}.`);
  process.exit(1);
}

// The same condition adds the upload steps in app.config.ts.
if (env.EAS_BUILD_RUNNER === "eas-build" && env.SENTRY_AUTH_TOKEN && env.SENTRY_ORG) {
  const { release } = buildInfo({ sha: env.EAS_BUILD_GIT_COMMIT_HASH });
  const buildNumber = env.EAS_BUILD_IOS_BUILD_NUMBER ?? env.EAS_BUILD_ANDROID_VERSION_CODE;
  const variables = {
    SENTRY_RELEASE: required(release === "local" ? undefined : release, "commit"),
    SENTRY_DIST: required(buildNumber, "build number"),
  };
  for (const [name, value] of Object.entries(variables)) execFileSync("set-env", [name, value]);
} else {
  console.log("No Sentry upload: that takes an EAS cloud build, SENTRY_AUTH_TOKEN and SENTRY_ORG.");
}
