/// <reference types="bun" />
import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import appJson from "../../app.json";
import { FONT_FAMILY } from "./fonts";

// docs/design/tokens.md#per-app: Atkinson Hyperlegible Next, static 400 and 600,
// embedded by the expo-font config plugin, under the family global.css names.
const root = join(import.meta.dir, "../..");
const expoFont = appJson.expo.plugins.find(
  (plugin): plugin is [string, { ios: { fonts: string[] }; android: AndroidFonts }] =>
    Array.isArray(plugin) && plugin[0] === "expo-font",
);
type AndroidFonts = {
  fonts: { fontFamily: string; fontDefinitions: { path: string; weight: number }[] }[];
};
const options = expoFont?.[1];

const REGULAR =
  "./node_modules/@expo-google-fonts/atkinson-hyperlegible-next/400Regular/AtkinsonHyperlegibleNext_400Regular.ttf";
const SEMIBOLD =
  "./node_modules/@expo-google-fonts/atkinson-hyperlegible-next/600SemiBold/AtkinsonHyperlegibleNext_600SemiBold.ttf";

test("iOS embeds exactly the 400 and 600 faces", () => {
  expect(options?.ios.fonts).toEqual([REGULAR, SEMIBOLD]);
});

test("Android embeds the same faces as one family at their weights", () => {
  expect(options?.android.fonts).toEqual([
    {
      fontFamily: "Atkinson Hyperlegible Next",
      fontDefinitions: [
        { path: REGULAR, weight: 400 },
        { path: SEMIBOLD, weight: 600 },
      ],
    },
  ]);
});

test.each([REGULAR, SEMIBOLD])("%s is installed", (path) => {
  expect(existsSync(join(root, path))).toBe(true);
});

test("the family the header titles name is the one global.css and the font plugin name", () => {
  const globalCss = readFileSync(join(root, "global.css"), "utf8");
  expect(globalCss).toContain(`--font-sans: "${FONT_FAMILY}";`);
  expect(options?.android.fonts[0]?.fontFamily).toBe(FONT_FAMILY);
});
