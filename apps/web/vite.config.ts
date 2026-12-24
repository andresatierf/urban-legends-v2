import { defineConfig, type Plugin } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// SPA mode (ADR-0010) still builds a server bundle, but only so Start can prerender the
// shell into dist/client/_shell.html. Delete it once that is done, so the build output
// is the static client alone. Runs after Start's own post-build (prerender) hook.
function dropPrerenderServer(): Plugin {
  return {
    name: "urban-legends:drop-prerender-server",
    enforce: "post",
    buildApp: {
      order: "post",
      async handler(builder) {
        const ssr = builder.environments.ssr;
        if (!ssr) return;
        await rm(resolve(ssr.config.root, ssr.config.build.outDir), {
          recursive: true,
          force: true,
        });
      },
    },
  };
}

// Under e2e the four signed-in browser contexts each load Paraglide's ~1,650 message modules
// unbundled, and Chromium starts refusing requests (net::ERR_INSUFFICIENT_RESOURCES). The
// e2e dev server (playwright.config.ts) pre-bundles the catalogue into one module; day-to-day
// dev keeps it as source so a recompiled catalogue shows up without a re-optimise.
const prebundleMessages = process.env["E2E_PREBUNDLE_I18N"] === "1";

// The commit CI built, read by src/lib/buildInfo.ts. Any other build bakes in none and reports `local`.
const inCi = Boolean(process.env["CI"]);
const releaseSha = inCi ? process.env["RELEASE_SHA"] : undefined;

export default defineConfig({
  define: { "import.meta.env.RELEASE_SHA": JSON.stringify(releaseSha ?? "") },
  // For Sentry only: scripts/source-maps.ts uploads and deletes them before a deploy. "hidden" leaves no
  // reference to them in the scripts.
  build: { sourcemap: inCi && "hidden" },
  ...(prebundleMessages && { optimizeDeps: { include: ["@urban-legends/i18n"] } }),
  resolve: {
    alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  plugins: [
    tailwindcss(),
    tanstackStart({ spa: { enabled: true } }),
    viteReact(),
    dropPrerenderServer(),
  ],
});
