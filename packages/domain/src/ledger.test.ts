import { describe, expect, test } from "bun:test";
import {
  ADJUSTMENT_AMOUNT_MAX,
  ADJUSTMENT_REASON_MAX,
  adjustmentIssues,
  splitAward,
} from "./ledger";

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

describe("Adjustment constants", () => {
  test("an Adjustment is at most 10,000 points either way, with a reason of up to 200 characters", () => {
    expect(ADJUSTMENT_AMOUNT_MAX).toBe(10_000);
    expect(ADJUSTMENT_REASON_MAX).toBe(200);
  });
});

describe("adjustmentIssues", () => {
  test.each(["5", "-4", "+12", "10000", "-10000", "  7  "])("accepts %p points", (amount) => {
    expect(adjustmentIssues({ amount, reason: "Bonus" })).toEqual({ amount: null, reason: null });
  });

  test.each([
    "",
    "0",
    "-0",
    "1.5",
    "5.",
    "10001",
    "-10001",
    "1e3",
    "0x10",
    "0b1",
    "+-5",
    "five",
    "Infinity",
  ])("refuses %p points", (amount) => {
    expect(adjustmentIssues({ amount, reason: "Bonus" })).toEqual({
      amount: "invalidAmount",
      reason: null,
    });
  });

  test.each(["", "   ", "x".repeat(201)])("refuses the reason %p", (reason) => {
    expect(adjustmentIssues({ amount: "5", reason }).reason).toBe("invalidReason");
  });

  test("a reason is checked trimmed, and a Reversal's alone carries no amount", () => {
    expect(adjustmentIssues({ reason: `  ${"x".repeat(200)}  ` })).toEqual({
      amount: null,
      reason: null,
    });
    expect(adjustmentIssues({ amount: "0", reason: "" })).toEqual({
      amount: "invalidAmount",
      reason: "invalidReason",
    });
  });
});
