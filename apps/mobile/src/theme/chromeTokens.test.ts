/// <reference types="bun" />
import { expect, test } from "bun:test";
import { readFileSync } from "fs";
import { CHROME_TOKENS } from "./chromeTokens";

// `useCSSVariable` only sees variables in Uniwind's compiled stylesheet. The
// `--color-*` aliases live in global.css's `@theme inline`, which Tailwind emits
// only when something happens to reference them; the raw tokens are plain
// custom properties, always emitted with a light and a dark value.
const css = readFileSync(require.resolve("@urban-legends/tokens/tokens.css"), "utf8");
const darkStart = css.indexOf("@variant dark");
const light = css.slice(0, darkStart);
const dark = css.slice(darkStart);

test.each([...CHROME_TOKENS])("%s is declared in tokens.css for light and dark", (name) => {
  const declaration = new RegExp(`${name}\\s*:`);
  expect(light).toMatch(declaration);
  expect(dark).toMatch(declaration);
});
