/// <reference types="bun" />
import { expect, test } from "bun:test";
import { relativeTime } from "./relativeTime";

const now = Date.UTC(2026, 7, 10, 12);
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

test.each([
  [0, "Just now"],
  [59 * SECOND, "Just now"],
  [MINUTE, "1 minute ago"],
  [59 * MINUTE, "59 minutes ago"],
  [HOUR, "1 hour ago"],
  [23 * HOUR, "23 hours ago"],
  [DAY, "1 day ago"],
  [6 * DAY, "6 days ago"],
])("%d ms ago reads %s", (ago, text) => {
  expect(relativeTime(now - ago, now)).toBe(text);
});

// Midnight UTC on 3 Aug is 20:00 on 2 Aug in New York.
test("past 7 days, the date in the given timezone", () => {
  const at = Date.UTC(2026, 7, 3, 0);
  expect(relativeTime(at, now, "America/New_York")).toBe("Aug 2, 2026");
  expect(relativeTime(at, now, "Europe/Lisbon")).toBe("Aug 3, 2026");
});
