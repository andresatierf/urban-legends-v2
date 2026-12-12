import { getLocale, m } from "@urban-legends/i18n";

type DatedRow = { occurredAt: number; amount: number };

/**
 * One day of a Ledger: its heading, its net points, and its rows with their place in the whole
 * list. `key` is its date, numbered when an earlier day had the same date, so a day an Entry
 * recorded late brings back never shares a key and a new row never remounts the day it joins.
 */
export type LedgerDay<R> = {
  key: string;
  heading: string;
  net: number;
  rows: Array<{ row: R; index: number }>;
};

const DAY_MS = 24 * 60 * 60 * 1000;

// The calendar day an instant falls on in `timeZone`, as "YYYY-MM-DD".
function dayKey(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).format(ms);
}

// The day before a "YYYY-MM-DD" key, on the calendar alone (no zone, so no DST skew).
function previousDayKey(key: string): string {
  return new Date(Date.parse(`${key}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10);
}

// "Today", "Yesterday", or the weekday and date ("Mon, Aug 10"), with the year once it is not this one.
function dayHeading(ms: number, key: string, timeZone: string, now: number): string {
  const today = dayKey(now, timeZone);
  if (key === today) return m["ledger.today"]();
  if (key === previousDayKey(today)) return m["ledger.yesterday"]();
  return new Intl.DateTimeFormat(getLocale(), {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(key.slice(0, 4) !== today.slice(0, 4) && { year: "numeric" }),
    timeZone,
  }).format(ms);
}

/**
 * A newest-first Ledger split into the Competition's calendar days
 * (docs/design/screens.md#ledger-grouped-by-day-with-filters): each day
 * headed "Today", "Yesterday" or its date, with the net of its rows. Only neighbouring rows
 * share a day: rows come in the order they were written, so an Entry recorded late can bring an
 * earlier day back. Rendering stays each app's.
 */
export function ledgerDays<R extends DatedRow>(
  rows: readonly R[],
  timeZone: string,
  now: number,
): Array<LedgerDay<R>> {
  const days: Array<LedgerDay<R> & { date: string }> = [];
  const runs = new Map<string, number>();
  rows.forEach((row, index) => {
    const date = dayKey(row.occurredAt, timeZone);
    let day = days.at(-1);
    if (day?.date !== date) {
      const run = runs.get(date) ?? 0;
      runs.set(date, run + 1);
      const heading = dayHeading(row.occurredAt, date, timeZone, now);
      day = { key: `${date}#${run}`, date, heading, net: 0, rows: [] };
      days.push(day);
    }
    day.net += row.amount;
    day.rows.push({ row, index });
  });
  return days.map(({ date: _date, ...day }) => day);
}
