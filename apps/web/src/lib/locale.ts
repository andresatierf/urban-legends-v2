import {
  getLocale,
  resolveLocale,
  setLocale as setParaglideLocale,
  type Locale,
} from "@urban-legends/i18n";
import { reloadPage } from "./reload";

// The web mirrors the chosen locale in the `locale` cookie (ADR-0009). The shared
// Paraglide runtime reads it first, before the browser's languages.
//
// Nothing here touches document at module scope: SPA mode prerenders the shell at
// build time, where it does not exist.

const LOCALE_COOKIE_MAX_AGE = 31536000;

export function localeCookie(locale: Locale): string {
  return `locale=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`;
}

/** Resolves this page's locale, once, before hydration. */
export function initLocale(): Locale {
  // Paraglide's first getLocale() writes the resolved locale back into the cookie
  // without SameSite on every page load, so ours goes straight after it.
  const locale = getLocale();
  document.cookie = localeCookie(locale);
  return locale;
}

/** Stores the locale and reloads the page into it (no reload when it is unchanged). */
export function setLocale(locale: Locale): void {
  const changed = locale !== getLocale();
  // Paraglide writes the same cookie without SameSite, and the last write sets the
  // attributes, so ours goes second. Its own reload is off: reloadPage is the one
  // screen tests stub.
  void setParaglideLocale(locale, { reload: false });
  document.cookie = localeCookie(locale);
  if (changed) reloadPage();
}

/**
 * Moves the page onto the signed-in User's stored locale when it differs from the
 * one this page resolved. `User.locale` outranks the cookie mirror (ADR-0009), and
 * a web locale change is a reload (ADR-0010).
 */
export function syncUserLocale(user: string | undefined): void {
  const current = getLocale();
  const wanted = resolveLocale({ user, mirror: current });
  if (wanted !== current) setLocale(wanted);
}
