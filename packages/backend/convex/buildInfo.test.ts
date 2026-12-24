import { afterEach, expect, test, vi } from "vitest";

import { backendBuildInfo } from "./buildInfo";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock("./release");
  vi.resetModules();
});

test("a deploy that CI did not make reports the local release", () => {
  vi.stubEnv("CONVEX_CLOUD_URL", "https://happy-otter-456.convex.cloud");

  expect(backendBuildInfo()).toEqual({ release: "local", environment: "dev" });
});

test("a CI deploy reports the release written into the generated constant", async () => {
  vi.resetModules();
  vi.doMock("./release", () => ({ RELEASE: "0123456789ab" }));
  const { backendBuildInfo: deployed } = await import("./buildInfo");

  expect(deployed().release).toBe("0123456789ab");
});
