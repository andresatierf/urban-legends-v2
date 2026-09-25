/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { readStoredTheme, THEME_STORAGE_KEY, type ThemePreference } from "./preference";

function storageWith(stored: string | null) {
  const keys: string[] = [];
  return {
    keys,
    getItem: async (key: string) => {
      keys.push(key);
      return stored;
    },
  };
}

const CASES: { stored: string | null; expected: ThemePreference }[] = [
  { stored: "light", expected: "light" },
  { stored: "dark", expected: "dark" },
  { stored: "system", expected: "system" },
  { stored: null, expected: "system" },
  { stored: "purple", expected: "system" },
  { stored: "", expected: "system" },
  { stored: "DARK", expected: "system" },
];

describe("readStoredTheme", () => {
  for (const { stored, expected } of CASES) {
    test(`stored ${JSON.stringify(stored)} → ${expected}`, async () => {
      expect(await readStoredTheme(storageWith(stored))).toBe(expected);
    });
  }

  test(`reads under the "${THEME_STORAGE_KEY}" key`, async () => {
    const storage = storageWith("dark");
    await readStoredTheme(storage);
    expect(THEME_STORAGE_KEY).toBe("theme");
    expect(storage.keys).toEqual([THEME_STORAGE_KEY]);
  });

  test("falls back to system when getItem rejects", async () => {
    const rejecting = { getItem: () => Promise.reject(new Error("storage unavailable")) };
    expect(await readStoredTheme(rejecting)).toBe("system");
  });

  test("falls back to system when getItem throws synchronously", async () => {
    const throwing = {
      getItem: (): Promise<string | null> => {
        throw new Error("native module missing");
      },
    };
    expect(await readStoredTheme(throwing)).toBe("system");
  });
});
