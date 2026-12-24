import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";

// Vitest runs from packages/backend. The script writes to a scratch file, never to convex/release.ts.
const script = "scripts/write-release.ts";
const committed = "convex/release.ts";
const sha = "0123456789abcdef0123456789abcdef01234567";

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "write-release-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function writeRelease(env: Record<string, string>) {
  const out = join(dir, "release.ts");
  const { status, stderr } = spawnSync("bun", [script, out], {
    env: { PATH: process.env["PATH"], ...env } as unknown as NodeJS.ProcessEnv,
    encoding: "utf8",
  });
  return { status, stderr, source: () => readFileSync(out, "utf8") };
}

test("CI's commit is written as the 12-character release", () => {
  const run = writeRelease({ CI: "true", RELEASE_SHA: sha });

  expect(run.stderr).toBe("");
  expect(run.source()).toContain('export const RELEASE: string = "0123456789ab";');
});

test("outside CI it writes the committed file, which says local", () => {
  const run = writeRelease({});

  expect(run.source()).toBe(readFileSync(committed, "utf8"));
  expect(run.source()).toContain('"local"');
});

test("a laptop cannot stamp a commit", () => {
  expect(writeRelease({ RELEASE_SHA: sha }).source()).toContain('"local"');
});

test.each([{}, { RELEASE_SHA: "main" }])("CI without a commit sha fails: %o", (env) => {
  const run = writeRelease({ CI: "true", ...env });

  expect(run.status).not.toBe(0);
  expect(run.stderr).toContain("RELEASE_SHA");
});

test("a production key for a deployment the domain package does not name fails", () => {
  const run = writeRelease({
    CI: "true",
    RELEASE_SHA: sha,
    CONVEX_DEPLOY_KEY: "prod:not-the-one-1|topsecret",
  });

  expect(run.status).not.toBe(0);
  expect(run.stderr).toContain("PRODUCTION_DEPLOYMENT");
  expect(run.stderr).not.toContain("topsecret");
});
