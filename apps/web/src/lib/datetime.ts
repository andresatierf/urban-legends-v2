import { getLocale } from "@urban-legends/i18n";

/**
 * A scoring-relevant instant in the Competition's own zone, which the caller
 * shows beside it (docs/layouts/web.md section 7).
 */
export function formatInstant(ms: number, timeZone: string, locale: string = getLocale()): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone }).format(ms);
}
