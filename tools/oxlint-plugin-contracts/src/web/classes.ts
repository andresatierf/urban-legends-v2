// Class-string reading shared by the web rules that check Tailwind utilities. Every string and
// template literal is read as candidate classes, so `cn(...)`, cva maps and class constants are
// covered too. Words of prose rarely look like a utility, and the rules match utilities exactly.
import type { Rule } from "../harness.ts";

/** The utility under any `variant:` prefixes and a leading or trailing `!` important marker. */
export function utility(token: string): string {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) start = i + 1;
  }
  return token.slice(start).replace(/^!|!$/g, "");
}

/** The whole tokens of a literal's text; `cut*` drops a token split by a template expression. */
function tokens(text: string, cutStart: boolean, cutEnd: boolean): string[] {
  const parts = text.split(/\s+/);
  if (cutStart && !/^\s/.test(text)) parts.shift();
  if (cutEnd && !/\s$/.test(text)) parts.pop();
  return parts.filter((part) => part !== "");
}

type Create = NonNullable<Rule["create"]>;
type Context = Parameters<Create>[0];
type Node = { range: [number, number] };

/** Visits each string literal and template quasi with its whole class tokens. */
export function classLists(check: (node: Node, list: string[]) => void): ReturnType<Create> {
  return {
    Literal(node) {
      if (typeof node.value === "string") check(node, tokens(node.value, false, false));
    },
    TemplateLiteral(node) {
      node.quasis.forEach((quasi, i) => {
        const text = quasi.value.cooked ?? quasi.value.raw;
        check(quasi, tokens(text, i > 0, !quasi.tail));
      });
    },
  };
}

/** A rule that reports every class token `matches` picks, under `messageId`. */
export function tokenRule(
  messageId: string,
  message: string,
  matches: (u: string) => boolean,
): Rule {
  return {
    meta: { type: "problem", messages: { [messageId]: message } },
    create: (context: Context) =>
      classLists((node, list) => {
        for (const token of list)
          if (matches(utility(token))) context.report({ node, messageId, data: { token } });
      }),
  };
}
