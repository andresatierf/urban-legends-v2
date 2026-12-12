/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { readFileSync } from "fs";
import { join } from "path";

// global.css is the mobile half of docs/design/tokens.md#per-app: it consumes the
// shared tokens.css and adds only the font family and the row height.
const globalCss = readFileSync(join(import.meta.dir, "../../global.css"), "utf8");
const tokensCss = readFileSync(require.resolve("@urban-legends/tokens/tokens.css"), "utf8");

// Every custom property tokens.css declares with a colour value, in either theme.
const colourTokens = [
  ...new Set(
    [...tokensCss.matchAll(/^\s*(--[a-z-]+):\s*(oklch\(|var\(--(primary|destructive)\))/gm)].map(
      ([, name]) => name,
    ),
  ),
];

describe("global.css", () => {
  test("consumes the shared tokens.css", () => {
    expect(globalCss).toContain('@import "@urban-legends/tokens/tokens.css";');
  });

  test("finds the colour set it maps", () => {
    // A guard on the regex above: the statuses, -subtle, ring-danger and scrim are in it.
    expect(colourTokens).toEqual(
      expect.arrayContaining([
        "--background",
        "--success-subtle",
        "--warning",
        "--info-subtle",
        "--destructive-foreground",
        "--ring-danger",
        "--scrim",
      ]),
    );
  });

  test.each(colourTokens)("maps %s to a --color-* utility", (name) => {
    expect(globalCss).toContain(`--color-${name.slice(2)}: var(${name});`);
  });

  test("sets Atkinson Hyperlegible Next as the one family", () => {
    expect(globalCss).toContain('--font-sans: "Atkinson Hyperlegible Next";');
    expect(globalCss).toContain("--font-*: initial;");
    expect(globalCss).not.toContain("--font-heading");
  });

  test("sets the row height to 48pt", () => {
    // React Native points are unitless; Uniwind compiles px to them one to one.
    expect(globalCss).toMatch(/--row-height:\s*48px;/);
  });

  test("resets Tailwind's type sizes and weights to the token scale", () => {
    expect(globalCss).toContain("--text-*: initial;");
    expect(globalCss).toContain("--font-weight-*: initial;");
    for (const step of ["caption", "body", "lead", "title", "heading"]) {
      expect(globalCss).toContain(`--text-${step}: var(--type-${step});`);
      expect(globalCss).toContain(`--text-${step}--line-height: var(--type-${step}-leading);`);
    }
    expect(globalCss).toContain("--font-weight-regular: var(--weight-regular);");
    expect(globalCss).toContain("--font-weight-semibold: var(--weight-semibold);");
  });

  test("keeps only the small and large radii", () => {
    expect(globalCss).toContain("--radius-*: initial;");
    expect(globalCss).toContain("--radius-sm: calc(var(--radius) * 0.6);");
    expect(globalCss).toContain("--radius-lg: var(--radius);");
  });
});
