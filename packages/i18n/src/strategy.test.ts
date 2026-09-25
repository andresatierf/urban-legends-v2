import { expect, test } from "bun:test";
import { strategy } from "./paraglide/runtime.js";

// ADR-0009: the one compiled strategy web, mobile and Convex all share.
test("the compiled runtime resolves cookie, then browser preference, then globalVariable, then en", () => {
  expect(strategy).toEqual(["cookie", "preferredLanguage", "globalVariable", "baseLocale"]);
});
