import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Uniwind } from "uniwind";
import { holdSplash } from "../splash";
import { useBoldText } from "./boldText";
import { readStoredTheme, THEME_STORAGE_KEY, type ThemePreference } from "./preference";

export type { ThemePreference };

// Hold the splash until the stored preference is applied, so the first visible frame
// already has the right theme. Children still render underneath from the first render.
const releaseSplash = holdSplash();

type ThemeContextValue = {
  preference: ThemePreference;
  setTheme: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [ready, setReady] = useState(false);
  useBoldText();

  useEffect(() => {
    void readStoredTheme(AsyncStorage).then((stored) => {
      // 'system' is Uniwind's follow-the-device mode, so the preference goes straight through.
      Uniwind.setTheme(stored);
      setPreference(stored);
      setReady(true);
    });
  }, []);

  // Runs after React has committed the themed tree.
  useEffect(() => {
    if (ready) releaseSplash();
  }, [ready]);

  const setTheme = useCallback((next: ThemePreference) => {
    Uniwind.setTheme(next);
    setPreference(next);
    AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {
      // Storage unavailable: the choice holds until the app restarts.
    });
  }, []);

  return <ThemeContext.Provider value={{ preference, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (value === null) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}
