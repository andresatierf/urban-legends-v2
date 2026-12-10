/** One catalogue as the check sees it, independent of the Paraglide compiler. */
export type Catalogue = {
  /** Every key each locale's catalogue declares. */
  keys: Readonly<Record<string, readonly string[]>>;
  /** Renders one message in one locale; may throw. */
  render: (locale: string, key: string) => string;
};

type Failure =
  | { kind: "missing-key"; key: string; locale: string }
  | { kind: "render"; key: string; locale: string; reason: string };

// ICU syntax compiles under inlang's format and silently renders `undefined other }`.
const SILENTLY_WRONG = ["}", "undefined"];

/**
 * ADR-0009's codegen gate: both catalogues declare the same keys, and every
 * message renders in every locale without throwing or leaking template syntax.
 * Returns every failure found, never just the first.
 */
export function checkMessages({ keys, render }: Catalogue): Failure[] {
  const failures: Failure[] = [];
  const allKeys = new Set(Object.values(keys).flat());

  for (const [locale, declared] of Object.entries(keys)) {
    const present = new Set(declared);
    for (const key of allKeys) {
      if (!present.has(key)) failures.push({ kind: "missing-key", key, locale });
    }
    for (const key of present) {
      let output: string;
      try {
        output = render(locale, key);
      } catch (error) {
        failures.push({ kind: "render", key, locale, reason: `threw: ${String(error)}` });
        continue;
      }
      const leaked = SILENTLY_WRONG.filter((fragment) => output.includes(fragment));
      if (leaked.length > 0) {
        failures.push({
          kind: "render",
          key,
          locale,
          reason: `rendered ${JSON.stringify(output)}, containing ${leaked.join(" and ")}`,
        });
      }
    }
  }
  return failures;
}
