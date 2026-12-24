import { afterEach, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Runs the real script on a small build output, with a stand-in for the sentry-cli binary that records
// the arguments it gets and whether the map was still there.
const RELEASE_SHA = "0123456789abcdef0123456789abcdef01234567";
const trusted = { CI: "true", RELEASE_SHA, SENTRY_AUTH_TOKEN: "token", SENTRY_ORG: "some-org" };

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

async function sourceMaps(env: Record<string, string>, cliExit = 0) {
  const dir = mkdtempSync(join(tmpdir(), "source-maps-"));
  dirs.push(dir);
  const client = join(dir, "client");
  const map = join(client, "assets/app.js.map");
  mkdirSync(join(client, "assets"), { recursive: true });
  await Bun.write(join(client, "assets/app.js"), "app()");
  await Bun.write(map, "{}");

  const cli = join(dir, "sentry-cli");
  const log = join(dir, "calls");
  await Bun.write(cli, `#!/bin/sh\n[ -f '${map}' ] && echo "$@" >> '${log}'\nexit ${cliExit}\n`);
  chmodSync(cli, 0o755);

  const run = Bun.spawnSync(["bun", join(import.meta.dir, "scripts/source-maps.ts"), client], {
    env: { PATH: process.env["PATH"], SENTRY_BINARY_PATH: cli, ...env },
  });
  return {
    exitCode: run.exitCode,
    output: run.stdout.toString() + run.stderr.toString(),
    calls: existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : [],
    mapLeft: existsSync(map),
    scriptLeft: existsSync(join(client, "assets/app.js")),
    client,
  };
}

test("a trusted CI build uploads its maps under the release the app reports, then deletes them", async () => {
  const run = await sourceMaps(trusted);
  expect(run.exitCode).toBe(0);
  expect(run.calls).toEqual([
    `sourcemaps inject ${run.client}`,
    `sourcemaps upload --org some-org --project web --release 0123456789ab --strict ${run.client}`,
  ]);
  expect(run).toMatchObject({ mapLeft: false, scriptLeft: true });
});

test.each([
  ["CI without a token", { SENTRY_AUTH_TOKEN: "" }],
  ["CI without an organization", { SENTRY_ORG: "" }],
  ["a laptop, even with a token", { CI: "" }],
])("%s uploads nothing and still deletes the maps", async (_, env) => {
  const run = await sourceMaps({ ...trusted, ...env });
  expect(run).toMatchObject({ exitCode: 0, calls: [], mapLeft: false });
  expect(run.output).toContain("not uploaded");
});

test("a trusted build without a commit fails rather than upload under `local`", async () => {
  const run = await sourceMaps({ ...trusted, RELEASE_SHA: "main" });
  expect(run).toMatchObject({ calls: [], mapLeft: false });
  expect(run.exitCode).not.toBe(0);
  expect(run.output).toContain("RELEASE_SHA");
});

test("a failed upload fails the build, and the maps are still deleted", async () => {
  const run = await sourceMaps(trusted, 1);
  expect(run.exitCode).not.toBe(0);
  expect(run.mapLeft).toBe(false);
});
