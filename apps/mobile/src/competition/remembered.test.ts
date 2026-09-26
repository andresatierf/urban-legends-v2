/// <reference types="bun" />
import { expect, test } from "bun:test";
import { readRememberedCompetition, REMEMBERED_COMPETITION_KEY } from "./remembered";

test("reads the stored id under its key", async () => {
  const keys: string[] = [];
  const storage = {
    getItem: async (key: string) => {
      keys.push(key);
      return "k57abc";
    },
  };

  expect(await readRememberedCompetition(storage)).toBe("k57abc");
  expect(keys).toEqual([REMEMBERED_COMPETITION_KEY]);
});

test("nothing stored reads as null", async () => {
  expect(await readRememberedCompetition({ getItem: async () => null })).toBeNull();
});

test("a failed read is null rather than a rejection", async () => {
  const storage = {
    getItem: async (): Promise<string | null> => {
      throw new Error("storage unavailable");
    },
  };

  expect(await readRememberedCompetition(storage)).toBeNull();
});
