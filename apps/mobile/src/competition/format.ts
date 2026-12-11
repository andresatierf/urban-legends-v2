import { getLocale } from "@urban-legends/i18n";

/**
 * A scoring-relevant instant in the Competition's own timezone, in the app's
 * locale. Screens show the zone beside it (docs/layouts/web.md §7).
 */
export function formatInstant(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat(getLocale(), {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(ms);
}

/** The time of day of an instant in the Competition's own timezone, for rows under a day heading. */
export function formatTime(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat(getLocale(), { timeStyle: "short", timeZone }).format(ms);
}
