import { expect, test } from "bun:test";
import { localeCookie } from "./locale";

test("the locale cookie is site-wide, kept for one year and SameSite=Lax", () => {
  expect(localeCookie("pt")).toBe("locale=pt; path=/; max-age=31536000; SameSite=Lax");
});
