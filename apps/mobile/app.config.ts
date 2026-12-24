import type { ConfigContext, ExpoConfig } from "expo/config";

// Adds to app.json what depends on where the build runs. EAS sets EAS_BUILD_* on its workers; a local
// build (`eas build --local`, `expo run`, `expo start`) carries no commit, so src/buildInfo.ts reports
// `local`, and never uploads to Sentry.
export default ({ config }: Pick<ConfigContext, "config">) => {
  const { EAS_BUILD_RUNNER, EAS_BUILD_GIT_COMMIT_HASH, SENTRY_AUTH_TOKEN, SENTRY_ORG } =
    process.env;
  const onEas = EAS_BUILD_RUNNER === "eas-build";
  const releaseSha = onEas ? EAS_BUILD_GIT_COMMIT_HASH : undefined;
  const uploads = onEas && SENTRY_AUTH_TOKEN && SENTRY_ORG;
  return {
    ...config,
    plugins: [...(config.plugins ?? []), ...(uploads ? [sentryUploads(SENTRY_ORG)] : [])],
    extra: { ...config.extra, releaseSha },
  } as ExpoConfig;
};

// All this plugin does is add the upload steps to the native projects, which fail without a token.
// Autolinking adds the SDK itself. The Android Gradle plugin is what uploads mapping files.
const sentryUploads = (organization: string) => [
  "@sentry/react-native/expo",
  {
    organization,
    project: "mobile",
    experimental_android: { enableAndroidGradlePlugin: true },
  },
];
