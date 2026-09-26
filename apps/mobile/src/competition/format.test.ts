/// <reference types="bun" />
import { expect, test } from "bun:test";
import { formatInstant } from "./format";

// Midnight UTC is 01:00 in Lisbon's summer time and 20:00 the day before in New York.
const instant = Date.UTC(2026, 7, 1, 0);

test("renders the instant in the given timezone, not the device's", () => {
  expect(formatInstant(instant, "Europe/Lisbon")).toMatch(/Aug 1, 2026.*1:00/);
  expect(formatInstant(instant, "America/New_York")).toMatch(/Jul 31, 2026.*8:00/);
});
