import { getLocale, m } from "@urban-legends/i18n";
import { wallTime } from "~/lib/datetime";

/**
 * A run of Ledger rows that fall on one calendar day, with its heading and net
 * points. `key` is its date, numbered when an earlier run had the same date, so
 * a new row never remounts the day it joins.
 */
export type LedgerDay<Row> = { key: string; heading: string; net: number; rows: Row[] };

// The "YYYY-MM-DD" date `ms` reads as in `timeZone`.
const dateIn = (ms: number, timeZone: string) => wallTime(ms, timeZone).slice(0, 10);

// The date before a "YYYY-MM-DD" one, by the calendar alone.
const dayBefore = (date: string) =>
  new Date(Date.parse(date) - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// "Today", "Yesterday", else the weekday and date, with the year when it isn't this one.
function headingFor(ms: number, date: string, today: string, timeZone: string): string {
  if (date === today) return m["ledger.today"]();
  if (date === dayBefore(today)) return m["ledger.yesterday"]();
  const otherYear = date.slice(0, 4) !== today.slice(0, 4);
  return new Intl.DateTimeFormat(getLocale(), {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: otherYear ? "numeric" : undefined,
  }).format(ms);
}

/**
 * docs/design/screens.md#ledger-grouped-by-day-with-filters: a newest-first
 * Ledger cut into the Competition's calendar days. Only neighbouring rows
 * share a day: rows come in the order they were written, so an Entry recorded
 * late can bring an earlier day back.
 */
export function ledgerDays<Row extends { occurredAt: number; amount: number }>(
  rows: readonly Row[],
  timeZone: string,
  now: number,
): LedgerDay<Row>[] {
  const today = dateIn(now, timeZone);
  const days: (LedgerDay<Row> & { date: string })[] = [];
  const runs = new Map<string, number>();
  for (const row of rows) {
    const date = dateIn(row.occurredAt, timeZone);
    const last = days.at(-1);
    if (last?.date === date) {
      last.rows.push(row);
      last.net += row.amount;
    } else {
      const heading = headingFor(row.occurredAt, date, today, timeZone);
      const run = runs.get(date) ?? 0;
      runs.set(date, run + 1);
      days.push({ key: `${date}#${run}`, date, heading, net: row.amount, rows: [row] });
    }
  }
  return days;
}
