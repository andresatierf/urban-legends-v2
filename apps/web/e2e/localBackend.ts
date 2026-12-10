// Playwright's backend webServer: `convex dev` on the harness's local deployment.
// `auth.config.ts` needs CLERK_JWT_ISSUER_DOMAIN before a push can land, and
// `convex env set` needs the backend up, so the first push fails; `convex dev`
// then watches the deployment's env and retries once the variables below are
// set. Playwright waits for its "Convex functions ready!" line.
import { spawn } from "node:child_process";
import {
  clerkIssuer,
  convex,
  convexCommand,
  LOCAL_CONVEX_SITE_PORT,
  LOCAL_CONVEX_URL,
} from "./localConvex";

const publishableKey = process.env["VITE_CLERK_PUBLISHABLE_KEY"];
if (!publishableKey)
  throw new Error("VITE_CLERK_PUBLISHABLE_KEY is not set; see the README's E2E section.");

const [bin, args, options] = convexCommand([
  "dev",
  "--codegen",
  "disable",
  "--typecheck",
  "disable",
  "--tail-logs",
  "disable",
  "--local-cloud-port",
  new URL(LOCAL_CONVEX_URL).port,
  "--local-site-port",
  String(LOCAL_CONVEX_SITE_PORT),
]);
const dev = spawn(bin, args, options);
const exited = new Promise<number>((resolve) =>
  dev.on("exit", (code, signal) => resolve(code ?? (signal ? 1 : 0))),
);

// Stop the backend with this wrapper, so a rerun finds the ports free.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => dev.kill(signal));
}

async function backendUp(): Promise<void> {
  const deadline = Date.now() + 150_000;
  while (Date.now() < deadline) {
    if (dev.exitCode !== null) process.exit(dev.exitCode);
    try {
      if ((await fetch(`${LOCAL_CONVEX_URL}/version`)).ok) return;
    } catch {
      // Not listening yet.
    }
    await Bun.sleep(250);
  }
  throw new Error(`the local backend did not answer on ${LOCAL_CONVEX_URL} in time`);
}

// A set can race the first push; the CLI retries a push, not an env set.
function setEnv(name: string, value: string): void {
  try {
    convex("env", "set", name, value);
  } catch {
    convex("env", "set", name, value);
  }
}

await backendUp();
setEnv("CLERK_JWT_ISSUER_DOMAIN", clerkIssuer(publishableKey));
setEnv("ALLOW_DESTRUCTIVE_DEV_TOOLS", "true");

process.exit(await exited);
