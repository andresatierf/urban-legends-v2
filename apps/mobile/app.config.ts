import type { ConfigContext, ExpoConfig } from "expo/config";

// Adds the commit being built to app.json, for src/buildInfo.ts. EAS sets both variables on its
// workers; a local build (`eas build --local`, `expo start`) carries no commit and reports `local`.
export default ({ config }: Pick<ConfigContext, "config">) => {
  const { EAS_BUILD_RUNNER, EAS_BUILD_GIT_COMMIT_HASH } = process.env;
  const releaseSha = EAS_BUILD_RUNNER === "eas-build" ? EAS_BUILD_GIT_COMMIT_HASH : undefined;
  return { ...config, extra: { ...config.extra, releaseSha } } as ExpoConfig;
};
