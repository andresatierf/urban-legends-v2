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

export default defineConfig({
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
