import { afterEach, expect, jest, test } from "@jest/globals";
import type { ExpoConfig } from "expo/config";
import appConfig from "../app.config";
import appJson from "../app.json";
import type { mobileBuildInfo } from "../src/buildInfo";

// The values are fixed when the app is built, so each case evaluates app.config.ts under a build's
// env, as EAS does, and loads a fresh accessor over the config that comes out.
const env = process.env;
afterEach(() => {
  process.env = env;
});

const EAS_BUILD_GIT_COMMIT_HASH = "0123456789abcdef0123456789abcdef01234567";

function buildInfoOf(buildEnv: Record<string, string>) {
  process.env = {
    ...env,
    EXPO_PUBLIC_CONVEX_URL: "https://happy-otter-456.convex.cloud",
    ...buildEnv,
  };
  const expoConfig = appConfig({ config: appJson.expo as Partial<ExpoConfig> });
  let info: typeof mobileBuildInfo | undefined;
  jest.isolateModules(() => {
    jest.doMock("expo-constants", () => ({ __esModule: true, default: { expoConfig } }));
    jest.doMock("expo-application", () => ({
      nativeBuildVersion: "42",
      nativeApplicationVersion: "1.2.0",
    }));
    info =
      jest.requireActual<typeof import("../src/buildInfo")>("../src/buildInfo").mobileBuildInfo;
  });
  return info;
}

test("an EAS cloud build reports its commit, build number and app version", () => {
  expect(buildInfoOf({ EAS_BUILD_RUNNER: "eas-build", EAS_BUILD_GIT_COMMIT_HASH })).toEqual({
    release: "0123456789ab",
    environment: "dev",
    buildNumber: "42",
    appVersion: "1.2.0",
  });
});

test("any other build is local", () => {
  expect(buildInfoOf({})).toMatchObject({ release: "local", environment: "dev" });
  expect(
    buildInfoOf({ EAS_BUILD_RUNNER: "local-build-plugin", EAS_BUILD_GIT_COMMIT_HASH }),
  ).toMatchObject({ release: "local" });
});
