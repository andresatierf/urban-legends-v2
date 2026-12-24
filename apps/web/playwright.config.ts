import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";
import { LOCAL_CONVEX_URL } from "./e2e/localConvex";

// VITE_CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY and the E2E emails (README, E2E).
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  testDir: "e2e",
  // One local backend holds all the state, so tests take turns.
  workers: 1,
  use: {
    baseURL: "http://localhost:3100",
    locale: "en-US",
  },
  projects: [
    { name: "setup", testMatch: /global\.setup\.ts/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /\.e2e\.ts$/,
      dependencies: ["setup"],
    },
  ],
  webServer: [
    {
      name: "backend",
      command: "bun e2e/localBackend.ts",
      // Not `url`: the backend answers before the functions are pushed.
      wait: { stderr: /Convex functions ready!/ },
      // The first run downloads the local backend binary.
      timeout: 180_000,
      reuseExistingServer: false,
    },
    {
      name: "web",
      // --force: the pre-bundled message catalogue (vite.config.ts) is rebuilt every run.
      command: "bunx vite dev --port 3100 --strictPort --force",
      url: "http://localhost:3100",
      // Process env beats .env.local in Vite, so the app never sees the cloud URL.
      // Nor telemetry keys: e2e runs never send any.
      env: {
        VITE_CONVEX_URL: LOCAL_CONVEX_URL,
        VITE_SENTRY_DSN: "",
        VITE_POSTHOG_KEY: "",
        E2E_PREBUNDLE_I18N: "1",
      },
      reuseExistingServer: false,
    },
  ],
});
