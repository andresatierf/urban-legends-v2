import { expect, test } from "bun:test";
import { formatInstant } from "./datetime";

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
