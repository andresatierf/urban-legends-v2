/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import type { Locale } from "@urban-legends/i18n";
import { LOCALE_STORAGE_KEY, restoreLocale } from "./mirror";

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

const CASES: { stored: string | null; preferred: string[]; expected: Locale }[] = [
  { stored: "pt", preferred: ["en-US"], expected: "pt" },
  { stored: "en", preferred: ["pt-BR"], expected: "en" },
  { stored: null, preferred: ["pt-BR"], expected: "pt" },
  { stored: null, preferred: ["fr-FR", "pt-PT"], expected: "pt" },
  { stored: null, preferred: ["fr-FR"], expected: "en" },
  { stored: "de", preferred: ["pt"], expected: "pt" },
];

describe("restoreLocale", () => {
  for (const { stored, preferred, expected } of CASES) {
    test(`stored ${JSON.stringify(stored)} + ${JSON.stringify(preferred)} → ${expected}`, async () => {
      expect(await restoreLocale(storageWith(stored), preferred)).toBe(expected);
    });
  }

  test(`reads under the "${LOCALE_STORAGE_KEY}" key`, async () => {
    const storage = storageWith("pt");
    await restoreLocale(storage, []);
    expect(LOCALE_STORAGE_KEY).toBe("locale");
    expect(storage.keys).toEqual([LOCALE_STORAGE_KEY]);
  });

  test("uses the device preference when getItem rejects", async () => {
    const rejecting = { getItem: () => Promise.reject(new Error("storage unavailable")) };
    expect(await restoreLocale(rejecting, ["pt-BR"])).toBe("pt");
  });

  test("uses the device preference when getItem throws synchronously", async () => {
    const throwing = {
      getItem: (): Promise<string | null> => {
        throw new Error("native module missing");
      },
    };
    expect(await restoreLocale(throwing, ["pt-BR"])).toBe("pt");
  });
});
