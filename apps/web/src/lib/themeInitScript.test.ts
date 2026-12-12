import { describe, expect, test } from "bun:test";
import { THEME_CASES } from "./theme.cases";
import { THEME_STORAGE_KEY } from "./theme";
import { THEME_INIT_SCRIPT } from "./themeInitScript";

// Runs the real script source, not a copy of its logic, against fake browser globals
// and reports the class it left on <html>.
function runScript(localStorage: { getItem(key: string): string | null }, osDark: boolean) {
  const classes = new Set<string>(["dark"]); // stale class, so "light" must actively remove it
  const document = {
    documentElement: {
      classList: {
        toggle: (name: string, force: boolean) =>
          force ? classes.add(name) : classes.delete(name),
      },
    },
  };
  const matchMedia = (query: string) => ({
    matches: query === "(prefers-color-scheme: dark)" && osDark,
  });
  // oxlint-disable-next-line typescript/no-implied-eval -- runs the inline script's real source on purpose
  new Function("document", "localStorage", "matchMedia", THEME_INIT_SCRIPT)(
    document,
    localStorage,
    matchMedia,
  );
  return classes.has("dark") ? "dark" : "light";
}

function storageWith(stored: string | null) {
  return { getItem: (key: string) => (key === THEME_STORAGE_KEY ? stored : null) };
}

describe("THEME_INIT_SCRIPT", () => {
  for (const { stored, osDark, expected } of THEME_CASES) {
    test(`stored ${JSON.stringify(stored)}, OS ${osDark ? "dark" : "light"} → ${expected}`, () => {
      expect(runScript(storageWith(stored), osDark)).toBe(expected);
    });
  }

  test("falls back to system when storage throws", () => {
    const throwing = {
      getItem: (): string | null => {
        throw new Error("SecurityError");
      },
    };
    expect(runScript(throwing, true)).toBe("dark");
    expect(runScript(throwing, false)).toBe("light");
  });
});
