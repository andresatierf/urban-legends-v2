/// <reference types="bun" />
import { expect, test } from "bun:test";
import { ledgerDays } from "./ledgerDays";

// "Now" is 10:00 UTC on Friday 14 August 2026, 11:00 in Lisbon (summer time).
const NOW = Date.UTC(2026, 7, 14, 10);
const row = (id: string, postedAt: number, amount: number, occurredAt = postedAt) => ({
  id,
  postedAt,
  occurredAt,
  amount,
});

test("groups newest-first rows by the Competition's calendar day they were posted, with each day's net", () => {
  const rows = [
    row("a", Date.UTC(2026, 7, 14, 9), 20),
    row("b", Date.UTC(2026, 7, 14, 0, 30), -5),
    row("c", Date.UTC(2026, 7, 13, 12), 8),
    row("d", Date.UTC(2026, 7, 10, 12), -3),
  ];

  const days = ledgerDays(rows, "Europe/Lisbon", NOW);

  expect(days.map((day) => [day.heading, day.net, day.rows.map((r) => r.row.id)])).toEqual([
    ["Posted today", 15, ["a", "b"]],
    ["Posted yesterday", 8, ["c"]],
    ["Posted Mon, Aug 10", -3, ["d"]],
  ]);
});

test("each row keeps its place in the whole list, for Show more to focus it", () => {
  const rows = [
    row("a", Date.UTC(2026, 7, 14, 9), 1),
    row("b", Date.UTC(2026, 7, 13, 9), 1),
    row("c", Date.UTC(2026, 7, 13, 8), 1),
  ];

  const days = ledgerDays(rows, "Europe/Lisbon", NOW);

  expect(days.flatMap((day) => day.rows.map((r) => r.index))).toEqual([0, 1, 2]);
});

test("the day boundary is the Competition's midnight, not UTC's", () => {
  // 23:30 UTC on the 13th is already 00:30 on the 14th in Lisbon, but still the 13th in New York.
  const late = [row("a", Date.UTC(2026, 7, 13, 23, 30), 4)];

  expect(ledgerDays(late, "Europe/Lisbon", NOW)[0]!.heading).toBe("Posted today");
  expect(ledgerDays(late, "America/New_York", NOW)[0]!.heading).toBe("Posted yesterday");
});

test("a day in another year names its year", () => {
  const old = [row("a", Date.UTC(2025, 11, 31, 12), 4)];

  expect(ledgerDays(old, "Europe/Lisbon", NOW)[0]!.heading).toBe("Posted Wed, Dec 31, 2025");
});

test("an Entry approved late joins the day it was posted, never bringing an earlier day back", () => {
  const rows = [
    row("a", Date.UTC(2026, 7, 14, 9), 1),
    row("b", Date.UTC(2026, 7, 14, 8), 1, Date.UTC(2026, 7, 10, 12)),
    row("c", Date.UTC(2026, 7, 13, 9), 1),
  ];

  const days = ledgerDays(rows, "Europe/Lisbon", NOW);

  expect(days.map((day) => day.heading)).toEqual(["Posted today", "Posted yesterday"]);
  expect(days[0]!.rows.map((r) => [r.row.id, r.dated])).toEqual([
    ["a", false],
    ["b", true],
  ]);
});
