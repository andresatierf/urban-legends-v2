import { expect, test } from "bun:test";
import { formatInstant, wallTime, zonedInstant } from "./datetime";

const SEPT_1_UTC = Date.UTC(2026, 8, 1);

// pt, for its 24-hour clock; en reads "1:00 AM".
test("an instant renders in the Competition's zone, not the viewer's", () => {
  expect(formatInstant(SEPT_1_UTC, "Europe/Lisbon", "pt")).toContain("01:00");
  expect(formatInstant(SEPT_1_UTC, "UTC", "pt")).toContain("00:00");
});

test("the date and clock follow the locale", () => {
  expect(formatInstant(SEPT_1_UTC, "Europe/Lisbon", "en")).toMatch(/^Sep 1, 2026, 1:00\sAM$/);
  expect(formatInstant(SEPT_1_UTC, "UTC", "pt")).toContain("set");
});

// Summer and winter Lisbon catch an offset applied the wrong way or not at all.
test("a wall time in a zone is the matching UTC instant", () => {
  expect(zonedInstant("2026-08-01T00:00", "Europe/Lisbon")).toBe(Date.UTC(2026, 6, 31, 23));
  expect(zonedInstant("2026-01-15T12:00", "Europe/Lisbon")).toBe(Date.UTC(2026, 0, 15, 12));
  expect(zonedInstant("2026-08-01T00:00", "UTC")).toBe(Date.UTC(2026, 7, 1));
  expect(zonedInstant("2026-03-01T09:30", "America/New_York")).toBe(Date.UTC(2026, 2, 1, 14, 30));
});

// Lisbon springs forward on 29 March 2026: 01:00 is the first moment of summer time.
test("a wall time on either side of a DST change takes that side's offset", () => {
  expect(zonedInstant("2026-03-29T00:30", "Europe/Lisbon")).toBe(Date.UTC(2026, 2, 29, 0, 30));
  expect(zonedInstant("2026-03-29T03:00", "Europe/Lisbon")).toBe(Date.UTC(2026, 2, 29, 2));
});

test("an empty or malformed wall time is NaN", () => {
  expect(zonedInstant("", "Europe/Lisbon")).toBeNaN();
  expect(zonedInstant("tomorrow", "Europe/Lisbon")).toBeNaN();
});

const WALL_TIMES = [
  ["2026-08-01T00:00", "Europe/Lisbon", Date.UTC(2026, 6, 31, 23)],
  ["2026-01-15T12:00", "Europe/Lisbon", Date.UTC(2026, 0, 15, 12)],
  ["2026-08-01T00:00", "UTC", Date.UTC(2026, 7, 1)],
  ["2026-03-01T09:30", "America/New_York", Date.UTC(2026, 2, 1, 14, 30)],
] as const;

test("an instant reads as the wall time in a zone, the inverse of zonedInstant", () => {
  for (const [local, zone, instant] of WALL_TIMES) {
    expect(wallTime(instant, zone)).toBe(local);
    expect(zonedInstant(wallTime(instant, zone), zone)).toBe(instant);
  }
});

// The seconds and milliseconds a datetime-local input cannot show are dropped.
test("an instant off the minute reads as its minute", () => {
  expect(wallTime(Date.UTC(2026, 7, 1, 10, 15, 42, 500), "UTC")).toBe("2026-08-01T10:15");
});
