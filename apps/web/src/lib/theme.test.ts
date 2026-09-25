import { describe, expect, test } from "bun:test";
import { THEME_CASES } from "./theme.cases";
import { readStoredTheme, resolveThemeClass, THEME_STORAGE_KEY } from "./theme";

function storageWith(stored: string | null) {
  return { getItem: (key: string) => (key === THEME_STORAGE_KEY ? stored : null) };
}

describe("resolveThemeClass", () => {
  for (const { stored, osDark, expected } of THEME_CASES) {
    test(`stored ${JSON.stringify(stored)}, OS ${osDark ? "dark" : "light"} → ${expected}`, () => {
      expect(resolveThemeClass(readStoredTheme(storageWith(stored)), osDark)).toBe(expected);
    });
  }
});

describe("readStoredTheme", () => {
  test("falls back to system when storage throws", () => {
    const throwing = {
      getItem: (): string | null => {
        throw new Error("SecurityError");
      },
    };
    expect(readStoredTheme(throwing)).toBe("system");
    expect(resolveThemeClass(readStoredTheme(throwing), true)).toBe("dark");
    expect(resolveThemeClass(readStoredTheme(throwing), false)).toBe("light");
  });
});
