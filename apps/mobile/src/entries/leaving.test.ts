/// <reference types="bun" />
import { expect, test } from "bun:test";
import { unlessLeaving } from "./leaving";

const entry = { entryId: "entry1" };
const refusal = new Error("notFound");

test("passes the read through, loaded or loading", () => {
  expect(unlessLeaving(entry, false)).toBe(entry);
  expect(unlessLeaving(undefined, false)).toBeUndefined();
});

test("holds the viewer's own Delete's refusal as still loading while the screen leaves", () => {
  expect(unlessLeaving(refusal, true)).toBeUndefined();
});

test("throws any other refusal on, as useQuery would", () => {
  expect(() => unlessLeaving(refusal, false)).toThrow(refusal);
});
