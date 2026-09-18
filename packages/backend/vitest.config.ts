import { defineConfig } from "vitest/config";

// convex-test needs an edge-like runtime; without this `convexTest()` fails with
// "import.meta.glob is not a function".
export default defineConfig({
  test: {
    environment: "edge-runtime",
  },
});
