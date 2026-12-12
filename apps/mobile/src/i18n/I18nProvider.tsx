import AsyncStorage from "@react-native-async-storage/async-storage";
import { baseLocale, setLocale as setParaglideLocale, type Locale } from "@urban-legends/i18n";
import { getLocales } from "expo-localization";
import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { holdSplash } from "../splash";
import { LOCALE_STORAGE_KEY, restoreLocale } from "./mirror";

export type { Locale };

// Hold the splash until the restored locale is applied, so the first visible frame is
// already in the right language. Children still render underneath from the first render.
const releaseSplash = holdSplash();

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** True once the mirror or device locale has been restored over the default. */
  ready: boolean;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(baseLocale);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void restoreLocale(
      AsyncStorage,
      getLocales().map((l) => l.languageTag),
    ).then((restored) => {
      // Paraglide's strategy falls through to its global on React Native: no cookie,
      // no navigator.languages. It must be set before the re-render reads getLocale().
      void setParaglideLocale(restored, { reload: false });
      setLocaleState(restored);
      setReady(true);
    });
  }, []);

  // Runs after React has committed the tree in the restored locale.
  useEffect(() => {
    if (ready) releaseSplash();
  }, [ready]);

  const setLocale = useCallback((next: Locale) => {
    void setParaglideLocale(next, { reload: false });
    setLocaleState(next);
    AsyncStorage.setItem(LOCALE_STORAGE_KEY, next).catch(() => {
      // Storage unavailable: the choice holds until the app restarts.
    });
  }, []);

  // `m[...]()` calls read the Paraglide global, not this context, and React would skip
  // re-rendering the unchanged children; keying on the locale remounts the subtree so
  // every string redraws together. Module-scope state such as the Convex client survives.
  return (
    <LocaleContext.Provider value={{ locale, setLocale, ready }}>
      <Fragment key={locale}>{children}</Fragment>
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext);
  if (value === null) throw new Error("useLocale must be used inside <I18nProvider>");
  return value;
}
