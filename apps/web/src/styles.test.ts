import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { compile } from "@tailwindcss/node";

// Compiles the real stylesheet with Tailwind and asks it for utilities, so each test
// checks what a class in a component actually produces. Spec: docs/design/tokens.md.
const stylesheet = fileURLToPath(new URL("./styles.css", import.meta.url));

const source = readFileSync(stylesheet, "utf8");
const base = fileURLToPath(new URL(".", import.meta.url));

// A fresh compiler per call: Tailwind's `build` accumulates every candidate it was ever given.
async function build(candidates: string[]): Promise<string> {
  const compiler = await compile(source, { base, onDependency: () => {} });
  return compiler.build(candidates);
}

describe("font", () => {
  test("Atkinson Hyperlegible Next is the only family", async () => {
    const css = await build(["font-sans"]);
    expect(css).toContain(`font-family: "Atkinson Hyperlegible Next Variable"`);
    expect(css).not.toMatch(/IBM Plex|Space Grotesk/);
  });

  test("font-heading no longer exists", async () => {
    expect(await build(["font-heading"])).not.toContain(".font-heading");
  });
});

describe("colour", () => {
  // Every colour in the shared token file; the scales, radius and elevation are not colours.
  const tokens = readFileSync(
    fileURLToPath(new URL("../../../packages/tokens/tokens.css", import.meta.url)),
    "utf8",
  );
  const notColour = /^(type|weight|motion|radius|elevation)\b/;
  const colours = [
    ...new Set([...tokens.matchAll(/^\s*--([a-z-]+):/gm)].map((match) => match[1] ?? "")),
  ].filter((name) => !notColour.test(name));

  test("the token file has the statuses, -subtle tints, ring-danger and scrim", () => {
    expect(colours).toEqual(
      expect.arrayContaining(["success-subtle", "warning", "info", "ring-danger", "scrim"]),
    );
  });

  test.each(colours)("bg-%s paints its token", async (name) => {
    expect(await build([`bg-${name}`])).toContain(`background-color: var(--${name})`);
  });

  test.each([
    "bg-sidebar",
    "bg-sidebar-accent",
    "bg-chart-1",
    "bg-black",
    "text-white",
    "bg-lime-500",
  ])("%s, from the old palette or Tailwind's, no longer exists", async (candidate) => {
    expect(await build([candidate])).not.toContain(`.${candidate}`);
  });

  test("every colour the stylesheet writes is a token value", async () => {
    // `@supports` conditions hold feature probes such as `rgb(from red r g b)`, not paint.
    const painted = (await build([])).replace(/@supports[^{]*/g, "");
    const literals = painted.match(/(oklch|rgba?|hsla?)\([^)]*\)|#[0-9a-f]{3,8}\b/gi) ?? [];
    expect(literals.filter((literal) => !tokens.includes(literal))).toEqual([]);
  });
});

describe("scales", () => {
  test.each<[string, ...string[]]>([
    [
      "text-caption",
      "font-size: var(--type-caption)",
      "line-height: var(--tw-leading, var(--type-caption-leading))",
    ],
    [
      "text-body",
      "font-size: var(--type-body)",
      "line-height: var(--tw-leading, var(--type-body-leading))",
    ],
    [
      "text-lead",
      "font-size: var(--type-lead)",
      "line-height: var(--tw-leading, var(--type-lead-leading))",
    ],
    [
      "text-title",
      "font-size: var(--type-title)",
      "line-height: var(--tw-leading, var(--type-title-leading))",
    ],
    [
      "text-heading",
      "font-size: var(--type-heading)",
      "line-height: var(--tw-leading, var(--type-heading-leading))",
    ],
    ["font-regular", "font-weight: var(--weight-regular)"],
    ["font-semibold", "font-weight: var(--weight-semibold)"],
    ["rounded-sm", "border-radius: calc(var(--radius) * 0.6)"],
    ["rounded-lg", "border-radius: var(--radius)"],
    ["shadow-elevation", "var(--elevation)"],
    ["ease-motion", "transition-timing-function: var(--motion-ease)"],
  ])("%s is on the scale", async (candidate, ...declarations) => {
    const css = await build([candidate]);
    for (const declaration of declarations) expect(css).toContain(declaration);
  });

  test.each([
    "text-xs",
    "text-sm",
    "text-base",
    "text-lg",
    "text-xl",
    "text-2xl",
    "text-3xl",
    "font-medium",
    "font-bold",
    "font-light",
    "rounded-md",
    "rounded-xl",
    "rounded-2xl",
    "shadow-sm",
    "shadow-md",
    "shadow-lg",
  ])("%s is off the scale and no longer exists", async (candidate) => {
    expect(await build([candidate])).not.toContain(`.${candidate}`);
  });

  test("a row is 40px high", async () => {
    expect(await build([])).toContain("--row-height: 40px");
  });
});
