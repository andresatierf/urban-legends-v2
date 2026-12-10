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
