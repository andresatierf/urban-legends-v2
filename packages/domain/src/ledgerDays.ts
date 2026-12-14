import { getLocale, m } from "@urban-legends/i18n";

type PostedRow = { postedAt: number; occurredAt: number; amount: number };

/**
 * One day of a Ledger: its heading, its net points, and its rows with their place in the whole
 * list. `key` is the day's date. `dated` marks a row that happened on another day than the
 * one it was posted on (a late-approved Entry, a Reversal), which shows its own date.
 */
export type LedgerDay<R> = {
  key: string;
  heading: string;
  net: number;
  rows: Array<{ row: R; index: number; dated: boolean }>;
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

// "Posted today", "Posted yesterday", or the weekday and date ("Posted Mon, Aug 10"), with the
// year once it is not this one.
function dayHeading(ms: number, key: string, timeZone: string, now: number): string {
  const today = dayKey(now, timeZone);
  if (key === today) return m["ledger.postedToday"]();
  if (key === previousDayKey(today)) return m["ledger.postedYesterday"]();
  const date = new Intl.DateTimeFormat(getLocale(), {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(key.slice(0, 4) !== today.slice(0, 4) && { year: "numeric" }),
    timeZone,
  }).format(ms);
  return m["ledger.postedOn"]({ date });
}

/**
 * A newest-first Ledger split into the Competition's calendar days by when each row was posted
 * (docs/design/screens.md#ledger-grouped-by-day-with-filters): each day headed "Posted today",
 * "Posted yesterday" or "Posted {date}", with the net of its rows. Rows come in the order they
 * were posted, so each day appears once. Rendering stays each app's.
 */
export function ledgerDays<R extends PostedRow>(
  rows: readonly R[],
  timeZone: string,
  now: number,
): Array<LedgerDay<R>> {
  const days: Array<LedgerDay<R>> = [];
  rows.forEach((row, index) => {
    const key = dayKey(row.postedAt, timeZone);
    let day = days.at(-1);
    if (day?.key !== key) {
      day = { key, heading: dayHeading(row.postedAt, key, timeZone, now), net: 0, rows: [] };
      days.push(day);
    }
    day.net += row.amount;
    day.rows.push({ row, index, dated: dayKey(row.occurredAt, timeZone) !== key });
  });
  return days;
}
