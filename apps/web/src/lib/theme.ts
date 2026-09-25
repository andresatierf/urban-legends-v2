import { useEffect } from "react";

// Theme is a per-device choice kept in localStorage (ADR-0008, ADR-0010). The blocking
// <head> script in themeInitScript.ts applies the same rule before first paint, and the
// shared case table in theme.cases.ts keeps the two in step.
//
// Nothing here touches localStorage, matchMedia or document at module scope: SPA mode
// prerenders the shell at build time, where none of them exist.

export type ThemePreference = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

export function resolveThemeClass(preference: ThemePreference, prefersDark: boolean): "light" | "dark" {
  if (preference === "system") return prefersDark ? "dark" : "light";
  return preference;
}

/** The stored preference, or `system` when it is absent, unrecognised, or storage throws. */
export function readStoredTheme(storage?: Pick<Storage, "getItem">): ThemePreference {
  try {
    const stored = (storage ?? localStorage).getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

export function writeStoredTheme(preference: ThemePreference): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage unavailable (private mode, blocked): the choice holds for this page only.
  }
}

function applyTheme(preference: ThemePreference): void {
  const themeClass = resolveThemeClass(preference, matchMedia(DARK_QUERY).matches);
  document.documentElement.classList.toggle("dark", themeClass === "dark");
}

/** Stores the preference and applies it immediately. */
export function setTheme(preference: ThemePreference): void {
  writeStoredTheme(preference);
  applyTheme(preference);
}

/** Keeps the `system` preference following the OS live after first paint. */
export function useThemeSync(): void {
  useEffect(() => {
    const query = matchMedia(DARK_QUERY);
    const onChange = () => {
      if (readStoredTheme() === "system") applyTheme("system");
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
}
