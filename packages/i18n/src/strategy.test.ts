import { expect, test } from "bun:test";
import { cookieMaxAge, cookieName, strategy } from "./paraglide/runtime.js";

// ADR-0009: the one compiled strategy web, mobile and Convex all share.
test("the compiled runtime resolves cookie, then browser preference, then globalVariable, then en", () => {
  expect(strategy).toEqual(["cookie", "preferredLanguage", "globalVariable", "baseLocale"]);
});

// ADR-0009: the web mirrors the locale in the `locale` cookie, kept for one year.
test("the compiled runtime reads and writes the locale cookie for one year", () => {
  expect(cookieName).toBe("locale");
  expect(cookieMaxAge).toBe(31536000);
});
