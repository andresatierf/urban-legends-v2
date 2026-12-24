import { afterEach, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import appJson from "./app.json";

const EAS_BUILD_GIT_COMMIT_HASH = "0123456789abcdef0123456789abcdef01234567";
// An EAS cloud worker with both Sentry variables set.
const cloud = {
  EAS_BUILD_RUNNER: "eas-build",
  EAS_BUILD_GIT_COMMIT_HASH,
  SENTRY_AUTH_TOKEN: "token",
  SENTRY_ORG: "some-org",
};
const untrusted: [string, Record<string, string>][] = [
  ["eas build --local", { ...cloud, EAS_BUILD_RUNNER: "local-build-plugin" }],
  ["a laptop, even with a token", { ...cloud, EAS_BUILD_RUNNER: "" }],
  ["EAS without a token", { ...cloud, SENTRY_AUTH_TOKEN: "" }],
  ["EAS without an organization", { ...cloud, SENTRY_ORG: "" }],
];

function run(command: string[], env: Record<string, string>, path = "") {
  const { exitCode, stdout, stderr } = Bun.spawnSync(command, {
    cwd: import.meta.dir,
    env: { PATH: `${path}:${process.env["PATH"]}`, ...env },
  });
  return { exitCode, stdout: stdout.toString(), stderr: stderr.toString() };
}

// The config each build evaluates, in its own process because app.config.ts reads the environment.
function sentryPlugin(env: Record<string, string>): unknown {
  const print = `
    const { default: configure } = await import("./app.config.ts");
    const { expo } = await import("./app.json");
    console.log(JSON.stringify(configure({ config: expo }).plugins));
  `;
  const { stdout, stderr } = run(["bun", "--eval", print], env);
  if (!stdout) throw new Error(stderr);
  const plugins = JSON.parse(stdout) as (string | [string, unknown])[];
  expect(plugins.slice(0, appJson.expo.plugins.length)).toEqual(
    appJson.expo.plugins as typeof plugins,
  );
  return plugins.find((plugin) => String(plugin).startsWith("@sentry"));
}

test("an EAS cloud build uploads to the `mobile` project, Android mapping files included", () => {
  expect(sentryPlugin(cloud)).toEqual([
    "@sentry/react-native/expo",
    {
      organization: "some-org",
      project: "mobile",
      experimental_android: { enableAndroidGradlePlugin: true },
    },
  ]);
});

test.each(untrusted)("%s has no upload step", (_, env) => {
  expect(sentryPlugin(env)).toBeUndefined();
});

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

// Runs the hook with a stand-in for `set-env`, the command EAS workers offer to pass variables on.
function exported(env: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "eas-hook-"));
  dirs.push(dir);
  const log = join(dir, "log");
  writeFileSync(join(dir, "set-env"), `#!/bin/sh\necho "$1=$2" >> '${log}'\n`);
  chmodSync(join(dir, "set-env"), 0o755);
  const result = run(["bun", "scripts/eas-sentry-env.ts"], env, dir);
  return { ...result, set: existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : [] };
}

test.each([
  ["ios", { EAS_BUILD_IOS_BUILD_NUMBER: "42" }],
  ["android", { EAS_BUILD_ANDROID_VERSION_CODE: "42" }],
])("%s uploads under the release and build number the app reports", (_, version) => {
  expect(exported({ ...cloud, ...version })).toMatchObject({
    exitCode: 0,
    set: ["SENTRY_RELEASE=0123456789ab", "SENTRY_DIST=42"],
  });
});

test.each(untrusted)("%s sets no release", (_, env) => {
  expect(exported(env)).toMatchObject({ exitCode: 0, set: [] });
});

test.each([
  ["build number", cloud],
  ["commit", { ...cloud, EAS_BUILD_GIT_COMMIT_HASH: "", EAS_BUILD_IOS_BUILD_NUMBER: "42" }],
])("an uploading build without a %s fails", (missing, env) => {
  const result = exported(env);
  expect(result.exitCode).not.toBe(0);
  expect(result.stderr).toContain(missing);
});
