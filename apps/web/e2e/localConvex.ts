import { execFileSync, type SpawnOptions } from "node:child_process";
import { resolve } from "node:path";

// The E2E harness's own anonymous local deployment. Every Convex CLI call it
// makes goes through here: from packages/backend/e2e, never packages/backend,
// because `convex dev` rewrites the `.env.local` of its working directory; and
// with `--env-file`, so a CONVEX_DEPLOYMENT in the environment can never point
// it at the cloud dev deployment.

const REPO = resolve(import.meta.dirname, "../../..");

export const BACKEND_DIR = resolve(REPO, "packages/backend/e2e");
export const ENV_FILE = resolve(BACKEND_DIR, "e2e.env");
const CONVEX_BIN = resolve(REPO, "packages/backend/node_modules/.bin/convex");

// Ports clear of a developer's own local deployment on 3210.
export const LOCAL_CONVEX_URL = "http://127.0.0.1:3310";
export const LOCAL_CONVEX_SITE_PORT = 3311;

/** The Clerk Frontend API URL a publishable key encodes: `pk_test_` + base64 of `<host>$`. */
export function clerkIssuer(publishableKey: string): string {
  const encoded = publishableKey.replace(/^pk_(test|live)_/, "");
  return `https://${Buffer.from(encoded, "base64").toString("utf8").replace(/\$$/, "")}`;
}

/** The binary, arguments and options for one Convex CLI call against the local deployment. */
export function convexCommand(args: string[]): [string, string[], SpawnOptions] {
  return [
    CONVEX_BIN,
    [...args, "--env-file", ENV_FILE],
    {
      cwd: BACKEND_DIR,
      // No prompts, and the fixed deployment name `anonymous-agent`.
      env: { ...process.env, CONVEX_AGENT_MODE: "anonymous" },
      stdio: "inherit",
    },
  ];
}

/** Runs one Convex CLI command to completion against the local deployment. */
export function convex(...args: string[]): void {
  const [bin, argv, options] = convexCommand(args);
  execFileSync(bin, argv, options);
}
