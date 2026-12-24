import { expect, test } from "bun:test";
import { fileURLToPath } from "node:url";
import type { webBuildInfo } from "./src/lib/buildInfo";

// Bundles the accessor alone with vite.config.ts's own `define`, then loads the result: the values
// are compiled in, so only built code shows what a build reports.
const root = fileURLToPath(new URL(".", import.meta.url));
const bundle = `
  import { build, loadConfigFromFile } from "vite";
  const { config } = await loadConfigFromFile({ command: "build", mode: "production" }, "vite.config.ts");
  const [{ output }] = await build({
    configFile: false,
    envFile: false,
    logLevel: "silent",
    define: config.define,
    build: { write: false, lib: { entry: "src/lib/buildInfo.ts", formats: ["es"] } },
  });
  const { webBuildInfo } = await import("data:text/javascript," + encodeURIComponent(output[0].code));
  console.log(JSON.stringify(webBuildInfo));
`;

function buildInfoOf(env: Record<string, string>): typeof webBuildInfo {
  const run = Bun.spawnSync(["node", "--input-type=module", "--eval", bundle], {
    cwd: root,
    env: {
      PATH: process.env["PATH"],
      VITE_CONVEX_URL: "https://happy-otter-456.convex.cloud",
      ...env,
    },
  });
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
  return JSON.parse(run.stdout.toString()) as typeof webBuildInfo;
}

const RELEASE_SHA = "0123456789abcdef0123456789abcdef01234567";

test("a CI build carries the 12-character commit as its release", () => {
  expect(buildInfoOf({ CI: "true", RELEASE_SHA })).toEqual({
    release: "0123456789ab",
    environment: "dev",
  });
}, 30_000);

test("any other build is local", () => {
  const local: typeof webBuildInfo = { release: "local", environment: "dev" };
  expect(buildInfoOf({})).toEqual(local);
  expect(buildInfoOf({ RELEASE_SHA })).toEqual(local);
}, 30_000);
