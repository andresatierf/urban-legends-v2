import { expect, test } from "bun:test";
import { REFUSAL_CODES } from "@urban-legends/domain";
import { locales } from "./paraglide/runtime.js";

// Every refusal the backend can throw has a message on every client, plus the
// fallback for anything unrecognised. Read from the raw catalogues, as
// check-messages does: the compiled module cannot show a missing key.
const REQUIRED = [...REFUSAL_CODES, "unknown"].map((code) => `error.${code}`);

test.each([...locales])("messages/%s.json declares an error.* message for every refusal code", async (locale) => {
  const catalogue: Record<string, unknown> = await Bun.file(new URL(`../messages/${locale}.json`, import.meta.url)).json();
  const missing = REQUIRED.filter((key) => !(key in catalogue)).map((key) => `${key} in messages/${locale}.json`);
  expect(missing).toEqual([]);
});
