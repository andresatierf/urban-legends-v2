// docs/design/tokens.md#scales: spacing has no tokens; Tailwind's 4px grid is limited to steps
// 1, 2, 3, 4, 6, 8 and 12 by this rule (docs/design/enforcement.md#lint). It reads every string and
// template literal as candidate classes, so `cn(...)`, cva maps and class constants are covered too.
import type { Rule } from "../harness.ts";

const SPACING =
  /^-?(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end|scroll-[mp][xytrblse]?)-(.+)$/;
const STEPS = new Set(["0", "1", "2", "3", "4", "6", "8", "12"]);
// Not spacing steps: auto margins, percentages for positioned insets, and token references.
const ALLOWED = /^(?:auto|full|\d+\/\d+|\(--[\w-]+\))$/;

/** The utility under any `variant:` prefixes and a leading `!` important marker. */
function utility(token: string): string {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) start = i + 1;
  }
  return token.slice(start).replace(/^!/, "");
}

function offScale(token: string): boolean {
  const match = SPACING.exec(utility(token));
  if (match === null) return false;
  const value = match[1]!;
  return !STEPS.has(value) && !ALLOWED.test(value);
}

/** The whole tokens of a literal's text; `cut*` drops a token split by a template expression. */
function tokens(text: string, cutStart: boolean, cutEnd: boolean): string[] {
  const parts = text.split(/\s+/);
  if (cutStart && !/^\s/.test(text)) parts.shift();
  if (cutEnd && !/\s$/.test(text)) parts.pop();
  return parts.filter((part) => part !== "");
}

const rule: Rule = {
  meta: {
    type: "problem",
    messages: {
      offScale:
        "Spacing `{{token}}` is off the 4px scale: use steps 1, 2, 3, 4, 6, 8 or 12, never an arbitrary value (docs/design/tokens.md#scales).",
    },
  },
  create(context) {
    const check = (node: { range: [number, number] }, list: string[]) => {
      for (const token of list)
        if (offScale(token)) context.report({ node, messageId: "offScale", data: { token } });
    };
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
  },
};

export default rule;
