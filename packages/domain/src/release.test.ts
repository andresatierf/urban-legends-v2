import { describe, expect, test } from "bun:test";
import { buildInfo } from "./index";

const PROD = "tall-tiger-123";
const sha = "0123456789abcdef0123456789abcdef01234567";

describe("release", () => {
  test("is the first 12 characters of the commit CI built", () => {
    expect(buildInfo({ sha }).release).toBe("0123456789ab");
    expect(buildInfo({ sha: "0123456789ab" }).release).toBe("0123456789ab");
  });

  test.each([undefined, "", "local", "main", "abc123"])("is local when the sha is %p", (value) => {
    expect(buildInfo({ sha: value }).release).toBe("local");
  });
});

describe("environment", () => {
  const environment = (convexUrl: string | undefined, production: string | null = PROD) =>
    buildInfo({ convexUrl }, production).environment;

  test("is prod only for the production deployment, whatever region its URL names", () => {
    expect(environment("https://tall-tiger-123.convex.cloud")).toBe("prod");
    expect(environment("https://tall-tiger-123.eu-west-1.convex.cloud/")).toBe("prod");
  });

  test.each([
    "https://happy-otter-456.convex.cloud",
    "https://tall-tiger-1234.convex.cloud",
    "http://127.0.0.1:3310",
    "",
    undefined,
  ])("is dev for %p", (url) => {
    expect(environment(url)).toBe("dev");
  });

  test("is dev everywhere while no production deployment exists", () => {
    expect(environment("https://tall-tiger-123.convex.cloud", null)).toBe("dev");
    expect(environment(undefined, null)).toBe("dev");
  });
});
