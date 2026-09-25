// The locale is mirrored in AsyncStorage under the same key as web's cookie (ADR-0009),
// so the first frame after a relaunch can be in the chosen language. This module stays
// pure, with no native or storage imports, so `bun test` can load it; I18nProvider
// injects the storage.
import { resolveLocale, type Locale } from "@urban-legends/i18n";

export const LOCALE_STORAGE_KEY = "locale";

/** The mirrored locale, else the first supported device preference, else `en`. */
export async function restoreLocale(
  storage: { getItem(key: string): Promise<string | null> },
  preferred: readonly string[],
): Promise<Locale> {
  let mirror: string | null = null;
  try {
    mirror = await storage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    // Storage unavailable: fall through to the device preference.
  }
  return resolveLocale({ mirror, preferred });
}
