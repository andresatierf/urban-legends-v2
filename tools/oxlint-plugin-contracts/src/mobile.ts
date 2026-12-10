// The mobile contract rules (docs/design/enforcement.md#lint), switched on for apps/mobile in .oxlintrc.json.
// Each rule lands with the ticket that builds the code it guards, with its test in test/mobile/<rule>.test.ts.
import type { Rule } from "./harness.ts";
import type { ContractsPlugin } from "./plugin.ts";

const CAPPING_PROPS = new Set(["numberOfLines", "maxFontSizeMultiplier"]);

/**
 * No `numberOfLines` or `maxFontSizeMultiplier`, as a JSX prop or an object key:
 * text wraps and scales at the largest font size. The tab bar and the header
 * badge are the contract's exceptions; their files switch the rule off in a
 * named override of .oxlintrc.json, not in the baseline.
 */
const noTextCapping: Rule = {
  meta: {
    messages: {
      capped:
        "No `numberOfLines` or `maxFontSizeMultiplier`: text wraps and scales, outside the tab bar and the header badge (docs/design/accessibility-mobile.md#largest-font-scale).",
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.type === "JSXIdentifier" && CAPPING_PROPS.has(node.name.name))
          context.report({ node, messageId: "capped" });
      },
      Property(node) {
        if (node.key.type === "Identifier" && CAPPING_PROPS.has(node.key.name))
          context.report({ node, messageId: "capped" });
      },
    };
  },
};

export default {
  meta: { name: "contracts-mobile" },
  rules: { "no-text-capping": noTextCapping },
} satisfies ContractsPlugin;
