// One case table for both theme tests, so theme.ts and the inline <head> script are
// held to the same rule. `stored` is the raw value under the storage key (null: absent).
export const THEME_CASES: ReadonlyArray<{
  stored: string | null;
  osDark: boolean;
  expected: "light" | "dark";
}> = [
  { stored: "light", osDark: false, expected: "light" },
  { stored: "light", osDark: true, expected: "light" },
  { stored: "dark", osDark: false, expected: "dark" },
  { stored: "dark", osDark: true, expected: "dark" },
  { stored: "system", osDark: false, expected: "light" },
  { stored: "system", osDark: true, expected: "dark" },
  { stored: null, osDark: false, expected: "light" },
  { stored: null, osDark: true, expected: "dark" },
  { stored: "purple", osDark: false, expected: "light" },
  { stored: "purple", osDark: true, expected: "dark" },
];
