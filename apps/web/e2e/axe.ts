import { readFileSync, writeFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { setTheme } from "./journey";

// axe at WCAG 2.2 AA against the baseline allowlist (docs/design/enforcement.md#axe-on-web).
//
// The baseline, `axe-baseline.json`, maps each scan's key (route, role and any open
// overlay) to the axe rules it violates today, in either theme. A scan fails on a rule
// the baseline does not list for its key, and on a listed rule that no longer fires,
// so a fix must remove its entry: the baseline only ever shrinks. No rule is disabled.
//
// `AXE_BASELINE=record bun run e2e -- e2e/axe.e2e.ts` rewrites the file from what the
// scans find instead of checking it. It recorded the first baseline; after that, a diff
// that adds an entry is a regression to fix, not to record.

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const MIN_AXE = [4, 11, 1];

const BASELINE_FILE = new URL("./axe-baseline.json", import.meta.url);
const RECORDING = process.env["AXE_BASELINE"] === "record";

type Baseline = Record<string, string[]>;

const baseline: Baseline = JSON.parse(readFileSync(BASELINE_FILE, "utf8"));
const found: Baseline = {};

function atLeast(version: string, minimum: number[]): boolean {
  const parts = version.split(".").map(Number);
  for (const [i, min] of minimum.entries()) {
    const part = parts[i] ?? 0;
    if (part !== min) return part > min;
  }
  return true;
}

/**
 * Scans the page as it stands, in light then dark, and checks the rules it violates
 * against the baseline's entry for `key`. Soft: one scan's failure doesn't stop the rest.
 * `exclude` leaves out third-party markup our code cannot change; each use is
 * documented in docs/design/enforcement.md#axe-on-web.
 */
export async function expectAxeBaseline(page: Page, key: string, exclude: string[] = []) {
  expect(found[key], `two scans share the key "${key}"`).toBeUndefined();
  const rules = new Set<string>();
  const details: string[] = [];
  for (const theme of ["light", "dark"] as const) {
    await setTheme(page, theme);
    const builder = new AxeBuilder({ page }).withTags(TAGS);
    for (const selector of exclude) builder.exclude(selector);
    const results = await builder.analyze();
    expect(
      atLeast(results.testEngine.version, MIN_AXE),
      `axe-core ${results.testEngine.version} is older than ${MIN_AXE.join(".")}`,
    ).toBe(true);
    for (const violation of results.violations) {
      rules.add(violation.id);
      const targets = violation.nodes.slice(0, 5).map((node) => node.target.join(" "));
      details.push(`  ${theme} ${violation.id} (${violation.help}): ${targets.join(" | ")}`);
    }
  }
  await setTheme(page, "light");
  found[key] = [...rules].sort();
  if (RECORDING) return;

  const allowed = baseline[key] ?? [];
  const added = found[key].filter((rule) => !allowed.includes(rule));
  const fixed = allowed.filter((rule) => !rules.has(rule));
  expect.soft(added, `new axe violations on "${key}":\n${details.join("\n")}`).toEqual([]);
  expect
    .soft(fixed, `fixed on "${key}": remove these rules from e2e/axe-baseline.json`)
    .toEqual([]);
}

/**
 * Ends the run: when recording, writes the baseline; otherwise checks that every
 * baseline entry belongs to a scan that ran, so a renamed or dropped scan can't
 * leave stale entries behind.
 */
export function finishAxeBaseline() {
  if (RECORDING) {
    const recorded: Baseline = {};
    for (const key of Object.keys(found).sort()) {
      if (found[key]!.length > 0) recorded[key] = found[key]!;
    }
    writeFileSync(BASELINE_FILE, `${JSON.stringify(recorded, null, 2)}\n`);
    return;
  }
  const unscanned = Object.keys(baseline).filter((key) => found[key] === undefined);
  expect
    .soft(unscanned, "baseline keys no scan produced: remove them from e2e/axe-baseline.json")
    .toEqual([]);
}
