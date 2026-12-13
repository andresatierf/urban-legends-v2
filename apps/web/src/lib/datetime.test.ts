import { describe, expect, test } from "bun:test";
import { formatInstant, formatRelative, formatWindow, wallTime, zonedInstant } from "./datetime";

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

const NOW = Date.UTC(2026, 8, 20, 12);
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

test("a recent instant reads relative to now, in the largest unit under a week", () => {
  expect(formatRelative(NOW - 30 * SECOND, NOW, undefined, "en")).toBe("now");
  expect(formatRelative(NOW - 5 * MINUTE, NOW, undefined, "en")).toBe("5 minutes ago");
  expect(formatRelative(NOW - 3 * HOUR, NOW, undefined, "en")).toBe("3 hours ago");
  expect(formatRelative(NOW - 2 * DAY, NOW, undefined, "en")).toBe("2 days ago");
});

test("from a week on it is a date, in the locale", () => {
  expect(formatRelative(NOW - 10 * DAY, NOW, "UTC", "en")).toBe("Sep 10, 2026");
  expect(formatRelative(NOW - 10 * DAY, NOW, "UTC", "pt")).toContain("set");
});

test("the date falls on the viewer's calendar day", () => {
  const nearMidnightUtc = Date.UTC(2026, 8, 1, 23, 30);
  const later = nearMidnightUtc + 10 * DAY;

  expect(formatRelative(nearMidnightUtc, later, "Pacific/Auckland", "en")).toBe("Sep 2, 2026");
  expect(formatRelative(nearMidnightUtc, later, "America/Los_Angeles", "en")).toBe("Sep 1, 2026");
});

describe("a Mission's window", () => {
  const zone = "Europe/Lisbon";
  const at = (wall: string) => zonedInstant(wall, zone);
  const before = at("2026-12-01T12:00");

  test("whole days drop their clock times", () => {
    expect(formatWindow(at("2026-12-12T00:00"), at("2026-12-13T23:59"), zone, before, "en")).toBe(
      "Sat, Dec 12 – Sun, Dec 13",
    );
  });

  test("a window ending at midnight ends the day before", () => {
    expect(formatWindow(at("2026-12-12T00:00"), at("2026-12-14T00:00"), zone, before, "en")).toBe(
      "Sat, Dec 12 – Sun, Dec 13",
    );
  });

  test("one whole day is named once", () => {
    expect(formatWindow(at("2026-12-13T00:00"), at("2026-12-13T23:59"), zone, before, "en")).toBe(
      "Sun, Dec 13",
    );
  });

  test("a window within one day names the day once", () => {
    expect(formatWindow(at("2026-12-13T09:00"), at("2026-12-13T17:30"), zone, before, "pt")).toBe(
      "dom., 13 de dez., 09:00 – 17:30",
    );
  });

  test("an open window reads until its end", () => {
    const now = at("2026-12-13T10:00");
    expect(formatWindow(at("2026-12-13T00:00"), at("2026-12-13T23:59"), zone, now, "en")).toBe(
      "until Sun, Dec 13",
    );
    expect(formatWindow(at("2026-12-01T09:00"), at("2026-12-14T18:00"), zone, now, "pt")).toBe(
      "até seg., 14 de dez., 18:00",
    );
  });

  test("the year shows only when it is not this year's", () => {
    expect(formatWindow(at("2025-12-31T00:00"), at("2026-01-01T23:59"), zone, before, "en")).toBe(
      "Wed, Dec 31, 2025 – Thu, Jan 1",
    );
  });
});
