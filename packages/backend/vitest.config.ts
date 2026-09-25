import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "convex",
          include: ["convex/**/*.test.ts"],
          // convex-test needs an edge-like runtime; without this `convexTest()` fails with
          // "import.meta.glob is not a function".
          environment: "edge-runtime",
        },
      },
      {
        extends: true,
        test: {
          name: "testing",
          include: ["testing/**/*.test.{ts,tsx}"],
          environment: "jsdom",
        },
      },
    ],
  },
});
