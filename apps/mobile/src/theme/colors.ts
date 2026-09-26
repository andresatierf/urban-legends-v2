import { useCSSVariable } from "uniwind";

const NAMES = ["--color-card", "--color-border", "--color-primary", "--color-foreground"] as const;

// Native navigator chrome (headers, the tab bar) takes colors as props rather
// than classes, so they are read from the theme's tokens. Undefined wherever
// Uniwind has no stylesheet (under Jest): the navigator keeps its defaults.
export function useThemeColors() {
  const [card, border, primary, foreground] = useCSSVariable([...NAMES]).map((value) =>
    typeof value === "string" ? value : undefined,
  );
  return { card, border, primary, foreground };
}
