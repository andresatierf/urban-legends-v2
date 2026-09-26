// The design tokens native navigator chrome reads through `useCSSVariable`:
// the raw ones from packages/tokens, not global.css's `--color-*` aliases,
// which `@theme inline` leaves out of the compiled stylesheet unless something
// else references them. Pure, so `bun test` can check each is declared in both
// themes.
export const CHROME_TOKENS = ["--card", "--border", "--primary", "--foreground"] as const;
