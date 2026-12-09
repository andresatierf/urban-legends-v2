import { expect, test } from "vitest";
import { sameValue } from "./sameValue";

test("primitives compare by value", () => {
  expect(sameValue(1, 1)).toBe(true);
  expect(sameValue("a", "a")).toBe(true);
  expect(sameValue(1, 2)).toBe(false);
  expect(sameValue(1, "1")).toBe(false);
  expect(sameValue(null, null)).toBe(true);
  expect(sameValue(null, {})).toBe(false);
  expect(sameValue({}, null)).toBe(false);
});

test("arrays compare item by item, in order", () => {
  expect(sameValue([1, [2, 3]], [1, [2, 3]])).toBe(true);
  expect(sameValue([1, 2], [2, 1])).toBe(false);
  expect(sameValue([1, 2], [1, 2, 3])).toBe(false);
  expect(sameValue([], {})).toBe(false);
  expect(sameValue({}, [])).toBe(false);
});

test("objects compare by key set, in any key order", () => {
  expect(sameValue({ a: 1, b: { c: [1] } }, { b: { c: [1] }, a: 1 })).toBe(true);
  expect(sameValue({ a: 1 }, { a: 2 })).toBe(false);
  expect(sameValue({ a: 1 }, { a: 1, b: 2 })).toBe(false);
  expect(sameValue({ a: undefined }, { b: undefined })).toBe(false);
});
