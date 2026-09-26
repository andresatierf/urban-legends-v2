import { useCSSVariable } from "uniwind";
import { CHROME_TOKENS } from "./chromeTokens";

// Native navigator chrome (headers, the tab bar) takes colors as props rather
// than classes, so they are read from the theme's tokens. Undefined wherever
// Uniwind has no stylesheet (under Jest): the navigator keeps its defaults.
export function useThemeColors() {
  const [card, border, primary, foreground] = useCSSVariable([...CHROME_TOKENS]).map((value) =>
    typeof value === "string" ? value : undefined,
  );
  return { card, border, primary, foreground };
}
