import { expect, test } from "bun:test";
import { locales, m } from "@urban-legends/i18n";
import { REFUSAL_CODES } from "./index";

// Every refusal the backend can throw has a message on every client, plus the
// fallback for anything unrecognised. That a key is in each locale's catalogue
// is check-messages' key-set parity, which codegen runs before these tests.
const CODES = [...REFUSAL_CODES, "unknown"] as const;

test.each(CODES.flatMap((code) => locales.map((locale) => [code, locale] as const)))(
  "error.%s renders in %s",
  (code, locale) => {
    const message = (m as Record<string, unknown>)[`error.${code}`];
    expect(typeof message).toBe("function");
    const text = (message as (inputs: object, options: { locale: string }) => string)(
      {},
      { locale },
    );
    expect(text.trim()).not.toBe("");
  },
);
