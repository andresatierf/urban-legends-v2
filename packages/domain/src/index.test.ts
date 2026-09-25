import { describe, expect, test } from "bun:test";
import { canTransition, REFUSAL_CODES } from "./index";

describe("canTransition", () => {
  test("follows the competition lifecycle in order", () => {
    expect(canTransition("draft", "registration")).toBe(true);
    expect(canTransition("registration", "active")).toBe(true);
    expect(canTransition("active", "ended")).toBe(true);
  });

  test("never moves backwards or skips a phase", () => {
    expect(canTransition("draft", "active")).toBe(false);
    expect(canTransition("ended", "draft")).toBe(false);
  });
});

describe("REFUSAL_CODES", () => {
  test("lists the five refusal codes in order", () => {
    expect(REFUSAL_CODES).toEqual([
      "unauthenticated",
      "notProvisioned",
      "userDeleted",
      "forbidden",
      "notFound",
    ]);
  });
});
