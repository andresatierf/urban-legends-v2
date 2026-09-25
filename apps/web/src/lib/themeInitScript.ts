// The blocking script inlined first in the shell's <head> (ADR-0010). It sets `dark` on
// <html> before first paint by the same rule as resolveThemeClass/readStoredTheme in
// theme.ts: stored "light" or "dark" wins, anything else (absent, unrecognised, storage
// throwing) means "system" and follows the OS. The storage key "theme" must match
// THEME_STORAGE_KEY. themeInitScript.test.ts runs this exact source over theme.ts's case
// table, so keep it self-contained: only the free variables document, localStorage and
// matchMedia.
export const THEME_INIT_SCRIPT = `(function () {
  var stored = null;
  try {
    stored = localStorage.getItem("theme");
  } catch (e) {}
  var dark = stored === "dark" || (stored !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
})();`;
