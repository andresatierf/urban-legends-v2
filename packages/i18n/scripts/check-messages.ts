// The render half of `codegen`: run after `paraglide-js compile`, fails on any catalogue problem.
import { checkMessages } from "../src/checkMessages.js";
import * as messages from "../src/paraglide/messages/_index.js";
import { locales } from "../src/paraglide/runtime.js";

type Message = (inputs: object, options: { locale: string }) => string;
const compiled = messages as unknown as Record<string, Message | undefined>;

// Key sets come from the raw catalogues: Paraglide compiles a key missing from one
// locale without complaint, so the compiled module cannot show the gap.
const keys: Record<string, string[]> = {};
for (const locale of locales) {
  const catalogue: Record<string, unknown> = await Bun.file(
    new URL(`../messages/${locale}.json`, import.meta.url),
  ).json();
  keys[locale] = Object.keys(catalogue).filter((key) => key !== "$schema");
}

// Every input a message reads gets the same value, so the check never needs to know
// a message's input names; 0, 1 and 4 cover `pt`'s and `en`'s plural categories.
const COUNTS = [0, 1, 4];

const failures = checkMessages({
  keys,
  render: (locale, key) => {
    const message = compiled[key];
    if (message === undefined) throw new Error("no compiled message; is src/paraglide stale?");
    return COUNTS.map((count) => message(new Proxy({}, { get: () => count }), { locale })).join(
      " | ",
    );
  },
});

if (failures.length > 0) {
  console.error(`check-messages: ${failures.length} problem(s) in the catalogue`);
  for (const failure of failures) {
    console.error(
      failure.kind === "missing-key"
        ? `  ${failure.key}: missing from messages/${failure.locale}.json`
        : `  ${failure.key} (${failure.locale}): ${failure.reason}`,
    );
  }
  process.exit(1);
}
console.log(
  `check-messages: ${Object.values(keys)[0]?.length ?? 0} key(s) identical and rendering in ${locales.join(", ")}`,
);
