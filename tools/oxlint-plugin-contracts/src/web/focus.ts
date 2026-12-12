// The focus indicator (docs/design/accessibility-web.md#focus-indicator): one solid 2px outline,
// offset 2px, with no alpha, and never removed without putting that ring back.
import type { Rule } from "../harness.ts";
import { classLists, tokenRule, utility } from "./classes.ts";

/** `ring-*` / `outline-*` with an opacity modifier, such as `ring-foreground/10`. */
export const noFocusAlpha = tokenRule(
  "alpha",
  "`{{token}}` puts alpha on a focus style: the ring is solid, at full strength (docs/design/accessibility-web.md#focus-indicator).",
  (u) => /^(?:ring|outline)(?:-[\w-]+)?\/\S+$/.test(u),
);

const REMOVES = /^outline-(?:none|hidden)$/;

/** `outline-none` / `outline-hidden` is allowed only next to the 2px ring (`*:outline-2`) in the same string. */
export const outlineNoneNeedsRing: Rule = {
  meta: {
    type: "problem",
    messages: {
      noRing:
        "`{{token}}` removes the outline without the ring utility: add the 2px ring (`focus-visible:outline-2`, or `data-highlighted:outline-2` on items) in the same class string (docs/design/accessibility-web.md#focus-indicator).",
    },
  },
  create: (context) =>
    classLists((node, list) => {
      if (list.some((token) => utility(token) === "outline-2")) return;
      for (const token of list)
        if (REMOVES.test(utility(token)))
          context.report({ node, messageId: "noRing", data: { token } });
    }),
};
