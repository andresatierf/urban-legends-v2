import { getLocale, type Locale, locales, m } from "@urban-legends/i18n";
import { setLocale } from "~/lib/locale";
import { useSession } from "~/lib/session";
import { cn } from "~/lib/utils";

/**
 * docs/design/components.md#shell: a two-segment control. The pressed segment has a --secondary
 * fill and semibold, and each segment carries its own `lang`. The signed-out language switch: the cookie mirror alone, as there is no User
 * to store it on. Signed in, the choice lives on /profile, so this renders nothing.
 */
export function LanguageToggle() {
  const session = useSession();
  if (session.state !== "signedOut") return null;
  const current = getLocale();

  return (
    <fieldset
      aria-label={m["language.label"]()}
      className="flex items-center gap-1 rounded-sm border border-border p-1 text-caption"
    >
      {locales.map((locale: Locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-pressed={locale === current}
          onClick={() => setLocale(locale)}
          className={cn(
            "min-h-6 min-w-8 rounded-sm px-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            locale === current && "bg-secondary font-semibold text-secondary-foreground",
          )}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </fieldset>
  );
}
