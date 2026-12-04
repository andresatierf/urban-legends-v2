import { describe, expect, test } from "bun:test";
import { splitAward } from "./ledger";

describe("splitAward", () => {
  // `toEqual` tells -0 from 0, so the negative rows also prove no share is -0.
  test.each<[number, number, number[]]>([
    [100, 3, [34, 33, 33]],
    [90, 3, [30, 30, 30]],
    [1, 3, [1, 0, 0]],
    [-100, 3, [-34, -33, -33]],
    [-1, 3, [-1, 0, 0]],
    [7, 1, [7]],
  ])("splits %p points across %p recipients", (points, count, shares) => {
    expect(splitAward(points, count)).toEqual(shares);
  });

  test.each<[number, number]>([
    [5, 0],
    [5, 1.5],
    [1.5, 2],
  ])("refuses %p points across %p recipients", (points, count) => {
    expect(() => splitAward(points, count)).toThrow();
  });
});
