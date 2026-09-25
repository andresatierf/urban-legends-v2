import { describe, expect, test } from "bun:test";
import {
  canTransition,
  DELETED_USER_NAME,
  displayName,
  REFUSAL_CODES,
  UNNAMED_USER_NAME,
} from "./index";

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
  test("lists the six refusal codes in order", () => {
    expect(REFUSAL_CODES).toEqual([
      "unauthenticated",
      "notProvisioned",
      "userDeleted",
      "forbidden",
      "notFound",
      "invalidTimezone",
    ]);
  });
});

describe("displayName", () => {
  test("joins first and last name", () => {
    expect(displayName({ firstName: "Ana", lastName: "Silva", email: "ana@x.com" })).toBe(
      "Ana Silva",
    );
  });

  test("uses whichever name part is present", () => {
    expect(displayName({ firstName: "Ana" })).toBe("Ana");
    expect(displayName({ lastName: "Silva" })).toBe("Silva");
  });

  test("trims surrounding whitespace", () => {
    expect(displayName({ firstName: "  Ana ", lastName: " Silva  " })).toBe("Ana Silva");
  });

  test("falls back to the email local part", () => {
    expect(displayName({ email: "ana@x.com" })).toBe("ana");
    expect(displayName({ firstName: "  ", lastName: "", email: "ana@x.com" })).toBe("ana");
  });

  test("is the unnamed placeholder with nothing to show", () => {
    expect(displayName({})).toBe(UNNAMED_USER_NAME);
    expect(displayName({ email: "@x.com" })).toBe(UNNAMED_USER_NAME);
  });

  test("is the deleted placeholder whatever fields remain", () => {
    expect(
      displayName({ firstName: "Ana", lastName: "Silva", email: "ana@x.com", deletedAt: 1 }),
    ).toBe("Deleted user");
    expect(displayName({ deletedAt: 1 })).toBe(DELETED_USER_NAME);
  });
});
