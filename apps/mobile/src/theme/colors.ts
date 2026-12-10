import { useCSSVariable } from "uniwind";
import { CHROME_TOKENS } from "./chromeTokens";

type ChromeToken = (typeof CHROME_TOKENS)[number];

// Native colour props (headers, the tab bar, Switch) take colours rather than
// classes, so they are read from the theme's tokens, keyed by token name.
// Undefined wherever Uniwind has no stylesheet: the native default stays.
export function useThemeColors(): Record<ChromeToken, string | undefined> {
  const values = useCSSVariable([...CHROME_TOKENS]);
  return Object.fromEntries(
    CHROME_TOKENS.map((name, index) => {
      const value = values[index];
      return [name, typeof value === "string" ? value : undefined];
    }),
  ) as Record<ChromeToken, string | undefined>;
}
