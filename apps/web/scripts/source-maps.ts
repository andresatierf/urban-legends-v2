// Runs on a built client before it is deployed: uploads its source maps to Sentry under the release the
// app reports, then deletes them, so they are never served. Only CI with both Sentry variables uploads;
// every other run just deletes.
import { execFileSync } from "node:child_process";
import { globSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import SentryCli from "@sentry/cli";
import { buildInfo } from "@urban-legends/domain";

const { CI, RELEASE_SHA, SENTRY_AUTH_TOKEN, SENTRY_ORG } = process.env;
const client = resolve(process.argv[2] ?? join(import.meta.dirname, "../dist/client"));

function upload(org: string) {
  const { release } = buildInfo({ sha: RELEASE_SHA });
  if (release === "local") throw new Error("RELEASE_SHA must be the commit sha that was built.");
  const sourcemaps = (...args: string[]) =>
    execFileSync(SentryCli.getPath(), ["sourcemaps", ...args, client], { stdio: "inherit" });
  // Stamps each script and its map with the Debug ID Sentry pairs them by, so the scripts change here:
  // deploy these files, not another build of the same commit.
  sourcemaps("inject");
  sourcemaps("upload", "--org", org, "--project", "web", "--release", release, "--strict");
}

try {
  if (CI && SENTRY_AUTH_TOKEN && SENTRY_ORG) upload(SENTRY_ORG);
  else console.log("Source maps not uploaded: that takes CI, SENTRY_AUTH_TOKEN and SENTRY_ORG.");
} finally {
  for (const map of globSync("**/*.map", { cwd: client })) rmSync(join(client, map));
}
