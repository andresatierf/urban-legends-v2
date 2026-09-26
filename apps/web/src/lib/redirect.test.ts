import { expect, test } from "bun:test";
import { safeRedirect } from "./redirect";

test.each(["/home", "/home?x=1#y"])("keeps the same-origin path %s", (value) => {
  expect(safeRedirect(value)).toBe(value);
});

test.each(["//evil.com", "/\\evil.com", "https://evil.com", "home", 42, undefined])(
  "drops %p, which could leave the site or is not a path",
  (value) => {
    expect(safeRedirect(value)).toBeUndefined();
  },
);
