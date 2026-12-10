import { getLocale, type Locale, locales, m } from "@urban-legends/i18n";
import { setLocale } from "~/lib/locale";
import { useSession } from "~/lib/session";
import { cn } from "~/lib/utils";

/**
 * The signed-out language switch: the cookie mirror alone, as there is no User
 * to store it on. Signed in, the choice lives on /profile, so this renders nothing.
 */
export function LanguageToggle() {
  const session = useSession();
  if (session.state !== "signedOut") return null;
  const current = getLocale();

  return (
    <div
      role="group"
      aria-label={m["language.label"]()}
      className="flex items-center rounded-md text-xs font-medium"
    >
      {locales.map((locale: Locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-pressed={locale === current}
          onClick={() => setLocale(locale)}
          className={cn(
            "rounded-md px-1.5 py-1 text-muted-foreground hover:bg-sidebar-accent",
            locale === current && "text-foreground",
          )}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
