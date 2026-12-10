// The design tokens native colour props (navigator chrome, the tab bar, Switch
// tints) read through `useCSSVariable`: the raw ones from packages/tokens, not
// global.css's `--color-*` aliases, which `@theme inline` leaves out of the
// compiled stylesheet unless something else references them. Pure, so `bun test`
// can check each is declared in both themes (docs/design/tokens.md#per-app).
export const CHROME_TOKENS = [
  "--background",
  "--foreground",
  "--border",
  "--primary",
  "--primary-foreground",
  "--muted-foreground",
  "--input",
] as const;
