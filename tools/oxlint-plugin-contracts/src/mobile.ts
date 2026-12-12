// The mobile contract rules (docs/design/enforcement.md#lint), switched on for apps/mobile in .oxlintrc.json.
// Each rule lands with the ticket that builds the code it guards, with its test in test/mobile/<rule>.test.ts.
import type { Rule } from "./harness.ts";
import type { ContractsPlugin } from "./plugin.ts";

// The `accessibility*` props with no `aria-*` replacement: the hint, the language and the
// iOS Large Content Viewer pair that tab labels and header controls carry.
const KEPT = new Set([
  "accessibilityHint",
  "accessibilityLanguage",
  "accessibilityShowsLargeContentViewer",
  "accessibilityLargeContentTitle",
]);

/** No `accessibility*` props: `role` and `aria-*` only, matching the web vocabulary. */
const noAccessibilityProps: Rule = {
  meta: {
    messages: {
      ariaInstead:
        "Use `role` and `aria-*` instead of `{{name}}`; only `accessibilityHint`, `accessibilityLanguage` and the Large Content Viewer pair stay (docs/design/accessibility-mobile.md#roles-and-labels).",
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier") return;
        const name = node.name.name;
        if (/^accessibility[A-Z]/.test(name) && !KEPT.has(name)) {
          context.report({ node, messageId: "ariaInstead", data: { name } });
        }
      },
    };
  },
};

const CAPPING_PROPS = new Set(["numberOfLines", "maxFontSizeMultiplier"]);

/**
 * No `numberOfLines` or `maxFontSizeMultiplier`, as a JSX prop or an object key (spread props,
 * screen options): text wraps and its scale is never capped.
 */
const noTextScaleCaps: Rule = {
  meta: {
    messages: {
      noCap:
        "Nothing truncates and font scale is never capped: drop `{{name}}` and let the text wrap; only the tab bar and the header badge may cap (docs/design/accessibility-mobile.md#largest-font-scale).",
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.type === "JSXIdentifier" && CAPPING_PROPS.has(node.name.name)) {
          context.report({ node, messageId: "noCap", data: { name: node.name.name } });
        }
      },
      Property(node) {
        if (node.key.type === "Identifier" && CAPPING_PROPS.has(node.key.name)) {
          context.report({ node, messageId: "noCap", data: { name: node.key.name } });
        }
      },
    };
  },
};

// The one file allowed to speak through AccessibilityInfo directly.
const ANNOUNCE_HELPER = /(^|\/)src\/a11y\/announce\.ts$/;

/** No `AccessibilityInfo.announceForAccessibility*` outside the `announce()` helper. */
const announceThroughHelper: Rule = {
  meta: {
    messages: {
      useAnnounce:
        "Announce through `announce()` from src/a11y/announce.ts, not AccessibilityInfo directly (docs/design/accessibility-mobile.md#announcements).",
    },
  },
  create(context) {
    if (ANNOUNCE_HELPER.test(context.filename.replaceAll("\\", "/"))) return {};
    return {
      MemberExpression(node) {
        if (
          node.property.type === "Identifier" &&
          node.property.name.startsWith("announceForAccessibility")
        ) {
          context.report({ node, messageId: "useAnnounce" });
        }
      },
    };
  },
};

const BY_TEST_ID = /^(get|getAll|query|queryAll|find|findAll)ByTestId$/;

/** In tests, no queries by `testID`: query by role, label or text. */
const noTestIdQueries: Rule = {
  meta: {
    messages: {
      byRole:
        "Query by role, label or text, not `{{name}}`, so every test also checks roles and names (docs/design/enforcement.md#mobile-automated-checks).",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const callee = node.callee;
        const name =
          callee.type === "Identifier"
            ? callee.name
            : callee.type === "MemberExpression" && callee.property.type === "Identifier"
              ? callee.property.name
              : undefined;
        if (name !== undefined && BY_TEST_ID.test(name)) {
          context.report({ node, messageId: "byRole", data: { name } });
        }
      },
    };
  },
};

export default {
  meta: { name: "contracts-mobile" },
  rules: {
    "no-accessibility-props": noAccessibilityProps,
    "no-text-scale-caps": noTextScaleCaps,
    "announce-through-helper": announceThroughHelper,
    "no-testid-queries": noTestIdQueries,
  },
} satisfies ContractsPlugin;
