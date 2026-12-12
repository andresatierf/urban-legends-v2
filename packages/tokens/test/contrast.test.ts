import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { contrast, readThemes, unpairedTokens } from "./contrast";

const themes = readThemes(readFileSync(new URL("../tokens.css", import.meta.url), "utf8"));

const TEXT = 4.5;
const NON_TEXT = 3;

const NEUTRAL_SURFACES = ["background", "card", "popover", "secondary", "muted", "accent"];
const STATUSES = ["destructive", "success", "warning", "info"];
const RING_SURFACES = ["background", "card", "popover", "muted", "accent"];

/**
 * The contract: every pair in docs/design/tokens.md#contrast, as [foreground, surface, required ratio].
 * A new foreground or surface token fails the coverage test below until it is paired here.
 */
const PAIRS: [string, string, number][] = [
  ...[...NEUTRAL_SURFACES, ...STATUSES.map((status) => `${status}-subtle`)].map(
    (surface): [string, string, number] => ["foreground", surface, TEXT],
  ),
  ["card-foreground", "card", TEXT],
  ["popover-foreground", "popover", TEXT],
  ["secondary-foreground", "secondary", TEXT],
  ["muted-foreground", "background", TEXT],
  ["muted-foreground", "muted", TEXT],
  ["muted-foreground", "popover", TEXT],
  ["primary", "background", TEXT],
  ["primary", "popover", TEXT],
  ["primary-foreground", "primary", TEXT],
  ["accent-foreground", "accent", TEXT],
  ["destructive-foreground", "destructive", TEXT],
  ...STATUSES.map((status): [string, string, number] => [status, `${status}-subtle`, TEXT]),
  ...STATUSES.map((status): [string, string, number] => [status, "background", TEXT]),
  ["input", "background", NON_TEXT],
  ["input", "popover", NON_TEXT],
  ...RING_SURFACES.map((surface): [string, string, number] => ["ring", surface, NON_TEXT]),
  ...RING_SURFACES.map((surface): [string, string, number] => ["ring-danger", surface, NON_TEXT]),
];

/** Colour tokens that are neither text nor a surface text sits on, so they take no pair. */
const UNPAIRED = [
  // Hairlines: structure, not a control boundary, so WCAG 1.4.11 does not apply (tokens.md#contrast).
  "border",
  // The veil behind dialogs: their content sits on the dialog's own --popover.
  "scrim",
];

describe("the pair table", () => {
  test("pairs every foreground and surface token in both themes", () => {
    for (const theme of Object.values(themes)) {
      expect(unpairedTokens(theme, PAIRS, UNPAIRED)).toEqual([]);
    }
  });

  test("fails on a new token until it is paired", () => {
    const { light } = readThemes(
      ":root { --background: oklch(1 0 0); --highlight: oklch(0.9 0.1 90); }",
    );
    expect(unpairedTokens(light, [], [])).toEqual(["background", "highlight"]);
    expect(unpairedTokens(light, [["highlight", "background", TEXT]], [])).toEqual([]);
  });
});

describe("the contrast reader", () => {
  test("matches the ratios measured in tokens.md", () => {
    expect(contrast(themes.light, "primary-foreground", "primary")).toBeCloseTo(9.41, 1);
    expect(contrast(themes.dark, "primary-foreground", "primary")).toBeCloseTo(9.58, 1);
  });

  const { light: fixture } = readThemes(`:root {
    --background: oklch(1 0 0);
    --ink: oklch(0 0 0);
    --veil: oklch(0 0 0 / 0.5);
    --ring: var(--focus);
    --focus: var(--ink);
  }`);

  test("resolves aliases through every hop", () => {
    expect(contrast(fixture, "ring", "background")).toBeCloseTo(21, 2);
  });

  test("blends a translucent colour over what is beneath it", () => {
    // Black at 50% over white is sRGB 0.5 grey: relative luminance 0.214, so 1.05 / 0.264.
    expect(contrast(fixture, "veil", "background")).toBeCloseTo(3.98, 2);
    expect(contrast(fixture, "background", "veil")).toBeCloseTo(3.98, 2);
  });

  test("rejects a pair that names no colour token", () => {
    expect(() => contrast(fixture, "missing", "background")).toThrow(
      "--missing is not a colour token",
    );
  });
});

for (const [name, theme] of Object.entries(themes)) {
  describe(`${name} theme`, () => {
    test.each(PAIRS)("--%s on --%s reaches %d:1", (fg, bg, required) => {
      expect(contrast(theme, fg, bg)).toBeGreaterThanOrEqual(required);
    });
  });
}
