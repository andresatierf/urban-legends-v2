// Theme is a per-device choice kept in AsyncStorage under the same key as web's
// localStorage (ADR-0008). This module stays pure, with no native or storage imports,
// so `bun test` can load it; ThemeProvider injects the storage.

export type ThemePreference = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "theme";

/** The stored value when it names a preference, otherwise `system`. */
export function parseThemePreference(stored: string | null): ThemePreference {
  return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
}

/** The stored preference, or `system` when it is absent, unrecognised, or storage fails. */
export async function readStoredTheme(storage: {
  getItem(key: string): Promise<string | null>;
}): Promise<ThemePreference> {
  try {
    return parseThemePreference(await storage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}
