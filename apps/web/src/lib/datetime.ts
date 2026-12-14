import { getLocale, type Locale, m } from "@urban-legends/i18n";

/**
 * A scoring-relevant instant in the Competition's own zone, which the caller
 * shows beside it (docs/layouts/web.md section 7).
 */
export function formatInstant(ms: number, timeZone: string, locale: string = getLocale()): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(ms);
}

/** The clock time alone of an instant in the Competition's zone, under a heading that names its day. */
export function formatTime(ms: number, timeZone: string, locale: string = getLocale()): string {
  return new Intl.DateTimeFormat(locale, { timeStyle: "short", timeZone }).format(ms);
}

const WALL_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

// How far `timeZone`'s clock runs ahead of UTC at `instant`, in ms. The parts
// carry no milliseconds, so `instant` must be a whole second.
function zoneOffset(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  const clock = Date.UTC(
    part("year"),
    part("month") - 1,
    part("day"),
    part("hour"),
    part("minute"),
    part("second"),
  );
  return clock - instant;
}

/**
 * The instant a `datetime-local` wall time ('YYYY-MM-DDTHH:mm') names in
 * `timeZone`, or NaN for an empty or malformed one. The offset is checked again
 * at the first guess, so a time just past a DST change takes that side's offset.
 */
export function zonedInstant(local: string, timeZone: string): number {
  const match = WALL_TIME.exec(local);
  if (match === null) return Number.NaN;
  const [, year, month, day, hour, minute] = match.map(Number) as number[];
  const wall = Date.UTC(year!, month! - 1, day!, hour!, minute!);
  const guess = wall - zoneOffset(wall, timeZone);
  return wall - zoneOffset(guess, timeZone);
}

/**
 * The `datetime-local` wall time ('YYYY-MM-DDTHH:mm') `ms` reads as in
 * `timeZone`: the inverse of zonedInstant, dropping seconds the input cannot show.
 */
export function wallTime(ms: number, timeZone: string): string {
  const instant = Math.floor(ms / 1000) * 1000;
  return new Date(instant + zoneOffset(instant, timeZone)).toISOString().slice(0, 16);
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// The wall clock and calendar day `ms` reads as in `timeZone`.
function zonedParts(ms: number, timeZone: string) {
  const [day, clock] = wallTime(ms, timeZone).split("T") as [string, string];
  return { day, year: day.slice(0, 4), clock };
}

/**
 * A Mission's window in the Competition's zone, as a reader scans it: a window
 * of whole days (00:00 to 23:59, or to the next midnight) drops its clock times,
 * a window within one day names that day once, and an open window reads
 * "until …" since its start no longer matters. The year shows only when it is
 * not `now`'s.
 */
export function formatWindow(
  startsAt: number,
  endsAt: number,
  timeZone: string,
  now: number,
  locale: Locale = getLocale(),
): string {
  const start = zonedParts(startsAt, timeZone);
  const endClock = zonedParts(endsAt, timeZone).clock;
  const wholeDays = start.clock === "00:00" && (endClock === "00:00" || endClock === "23:59");
  // A whole-day window ending on a midnight ends, as a reader counts days, the day before.
  const shownEnd = wholeDays && endClock === "00:00" ? endsAt - MINUTE : endsAt;
  const end = zonedParts(shownEnd, timeZone);
  const thisYear = zonedParts(now, timeZone).year;
  const dated = (ms: number, year: string) => {
    const day = new Intl.DateTimeFormat(locale, {
      weekday: "short",
      day: "numeric",
      month: "short",
      ...(year === thisYear ? {} : { year: "numeric" }),
      timeZone,
    }).format(ms);
    return wholeDays ? day : `${day}, ${formatTime(ms, timeZone, locale)}`;
  };
  const endText = dated(shownEnd, end.year);

  if (now >= startsAt && now < endsAt)
    return m["mission.windowUntil"]({ end: endText }, { locale });
  if (start.day !== end.day) {
    return m["mission.window"]({ start: dated(startsAt, start.year), end: endText }, { locale });
  }
  if (wholeDays) return endText;
  return m["mission.window"](
    { start: dated(startsAt, start.year), end: formatTime(endsAt, timeZone, locale) },
    { locale },
  );
}

// Each unit applies below the next one's size; a week or more is a date.
const RELATIVE_UNITS: [unit: Intl.RelativeTimeFormatUnit, size: number, below: number][] = [
  ["minute", MINUTE, HOUR],
  ["hour", HOUR, DAY],
  ["day", DAY, 7 * DAY],
];

/**
 * A personal timestamp ("now", "5 minutes ago"), dated in the viewer's zone once
 * it is a week old (docs/layouts/web.md section 7). `timeZone` absent is the device's.
 */
export function formatRelative(
  ms: number,
  now: number,
  timeZone?: string,
  locale: string = getLocale(),
): string {
  // A clock running ahead of the server's reads as now, never as the future.
  const elapsed = Math.max(now - ms, 0);
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (elapsed < MINUTE) return relative.format(0, "second");
  for (const [unit, size, below] of RELATIVE_UNITS) {
    if (elapsed < below) return relative.format(-Math.floor(elapsed / size), unit);
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone }).format(ms);
}

// Each unit applies below the next one's size; days have no ceiling.
const WAITING_UNITS: [unit: "minute" | "hour" | "day", size: number, below: number][] = [
  ["minute", MINUTE, HOUR],
  ["hour", HOUR, DAY],
  ["day", DAY, Number.POSITIVE_INFINITY],
];

/**
 * How long something has waited since `ms`, as a short duration in whole units
 * ("5 min", "2 hr", "3 days"); under a minute reads as one.
 */
export function formatWaiting(ms: number, now: number, locale: string = getLocale()): string {
  const elapsed = Math.max(now - ms, MINUTE);
  const [unit, size] = WAITING_UNITS.find(([, , below]) => elapsed < below)!;
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "short" }).format(
    Math.floor(elapsed / size),
  );
}
