import viteReact from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Screen tests only (test/**). No tanstackStart plugin: it does not run under
// Vitest (TanStack/router#6246), and routeTree.gen.ts is committed anyway. The
// pure tests under src/ stay on `bun test`.
export default defineConfig({
  resolve: {
    alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  plugins: [viteReact()],
  test: {
    environment: "jsdom",
    include: ["test/**/*.test.tsx"],
    setupFiles: ["./test/setup.ts"],
    // A cold first render while turbo runs every workspace's tests at once can
    // take several seconds; the default 5 s cut off tests that pass in one.
    testTimeout: 15_000,
  },
});
