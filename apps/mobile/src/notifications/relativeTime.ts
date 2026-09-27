import { getLocale, m } from "@urban-legends/i18n";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * How long ago `at` was, from `now`, in the app's locale; past a week, the date
 * in `timeZone` (the device's when undefined). Paraglide's plurals rather than
 * Intl.RelativeTimeFormat, which Hermes lacks.
 */
export function relativeTime(at: number, now: number, timeZone?: string): string {
  const ago = now - at;
  if (ago < MINUTE) return m["inbox.justNow"]();
  if (ago < HOUR) return m["inbox.minutesAgo"]({ count: Math.floor(ago / MINUTE) });
  if (ago < DAY) return m["inbox.hoursAgo"]({ count: Math.floor(ago / HOUR) });
  if (ago < 7 * DAY) return m["inbox.daysAgo"]({ count: Math.floor(ago / DAY) });
  return new Intl.DateTimeFormat(getLocale(), { dateStyle: "medium", timeZone }).format(at);
}
