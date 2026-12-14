// Calendar days in a Competition's timezone, as "YYYY-MM-DD" keys. The keys sort as strings,
// and stepping between them is calendar arithmetic alone (no zone, so no DST skew).

/** A Ledger row's points and the instant they count from. */
export type DatedAmount = { occurredAt: number; amount: number };

const DAY_MS = 24 * 60 * 60 * 1000;

// One formatter per zone: building an Intl.DateTimeFormat costs more than formatting with it.
const formatters = new Map<string, Intl.DateTimeFormat>();

// The calendar day an instant falls on in `timeZone`, as "YYYY-MM-DD".
export function dayKey(ms: number, timeZone: string): string {
  let format = formatters.get(timeZone);
  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone,
    });
    formatters.set(timeZone, format);
  }
  return format.format(ms);
}

// A day key as that day's UTC midnight: a zone-free stand-in for the calendar day, for
// arithmetic and for charting days on a time axis.
export const dayKeyDate = (key: string): Date => new Date(`${key}T00:00:00Z`);

// The key `days` calendar days after (or, negative, before) `key`.
export function shiftDayKey(key: string, days: number): string {
  return new Date(dayKeyDate(key).getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

/** Every day key from `first` to `last`, both included. Always at least `first`, even when `last` comes first. */
export function dayKeysBetween(first: string, last: string): string[] {
  const days = [first];
  for (let next = shiftDayKey(first, 1); next <= last; next = shiftDayKey(next, 1)) {
    days.push(next);
  }
  return days;
}

/**
 * A running total of `rows` at the end of each of `days` (ascending keys), each row on the day
 * its `occurredAt` falls on in `timeZone`. A row before the first day counts from the first, and
 * one after the last counts on the last, so the last total is always the sum of every row.
 */
export function cumulativeByDay(
  rows: readonly DatedAmount[],
  days: readonly string[],
  timeZone: string,
): number[] {
  const position = new Map(days.map((day, index) => [day, index]));
  const net = days.map(() => 0);
  for (const row of rows) {
    const key = dayKey(row.occurredAt, timeZone);
    const index = position.get(key) ?? (key < days[0]! ? 0 : days.length - 1);
    net[index]! += row.amount;
  }
  let running = 0;
  return net.map((amount) => (running += amount));
}
