// Reads tokens.css the way Uniwind and the browsers do (docs/design/enforcement.md#token-contrast-check):
// resolves `var()` aliases, gamut-maps oklch to sRGB, and alpha-blends a translucent colour over what is
// beneath it, then measures the WCAG 2 contrast ratio.
import { blend, parse, toGamut, wcagContrast, type Color } from "culori";

/** One theme's colour tokens, by name without the leading `--`, as written in tokens.css. */
type Theme = ReadonlyMap<string, string>;

const COLOUR_VALUE = /^(oklch\(|var\()/;

function colourDeclarations(block: string): [string, string][] {
  return [...block.matchAll(/--([\w-]+):\s*([^;]+);/g)]
    .map(([, name, value]) => [name ?? "", (value ?? "").trim()] as [string, string])
    .filter(([, value]) => COLOUR_VALUE.test(value));
}

/** The light theme is `:root`; the dark theme is `:root` overridden by its `@variant dark` block. */
export function readThemes(css: string): { light: Theme; dark: Theme } {
  const withoutComments = css.replaceAll(/\/\*[\s\S]*?\*\//g, "");
  const [light = "", dark = ""] = withoutComments.split("@variant dark");
  const lightTokens = new Map(colourDeclarations(light));
  return { light: lightTokens, dark: new Map([...lightTokens, ...colourDeclarations(dark)]) };
}

const toSrgb = toGamut("rgb", "oklch");

function resolve(theme: Theme, name: string, seen: string[] = []): Color {
  const value = theme.get(name);
  if (value === undefined) throw new Error(`--${name} is not a colour token`);
  if (seen.includes(name))
    throw new Error(`--${name} aliases itself: ${[...seen, name].join(" → ")}`);
  const alias = /^var\(--([\w-]+)\)$/.exec(value)?.[1];
  if (alias !== undefined) return resolve(theme, alias, [...seen, name]);
  const colour = parse(value);
  if (colour === undefined) throw new Error(`--${name} has an unparseable value: ${value}`);
  return colour;
}

/** `name` as the sRGB colour on screen: a translucent colour is blended over `beneath`. */
function onScreen(theme: Theme, name: string, beneath: Color): Color {
  const colour = toSrgb(resolve(theme, name));
  return (colour.alpha ?? 1) < 1 ? blend([beneath, colour]) : colour;
}

/** The WCAG 2 ratio of `fg` drawn on `bg`; a translucent `bg` sits on `--background`. */
export function contrast(theme: Theme, fg: string, bg: string): number {
  const ground = onScreen(theme, bg, toSrgb(resolve(theme, "background")));
  return wcagContrast(onScreen(theme, fg, ground), ground);
}

/** The colour tokens of `theme` that no pair names and that are not exempt, in file order. */
export function unpairedTokens(
  theme: Theme,
  pairs: readonly (readonly [string, string, number])[],
  exempt: readonly string[],
): string[] {
  const paired = new Set([...exempt, ...pairs.flatMap(([fg, bg]) => [fg, bg])]);
  return [...theme.keys()].filter((name) => !paired.has(name));
}
