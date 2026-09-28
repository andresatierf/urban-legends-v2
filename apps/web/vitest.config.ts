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
    // A screen test awaits several async queries of up to 3s each (test/setup.ts),
    // on a machine shared with every other package's tests: 5s per test is less
    // than two of them.
    testTimeout: 20_000,
  },
});
