// The toast contract (docs/design/components.md#toast): a toast reports an
// outcome and carries no actions, and a refusal is never a toast.
import type { Rule } from "../harness.ts";

type Expression = { type: string; name?: unknown; object?: unknown; property?: unknown };

const isToast = (node: unknown) =>
  (node as Expression).type === "Identifier" && (node as Expression).name === "toast";

/** `toast` itself or one of its variants (`toast.success`), as called. */
function isToastCall(callee: Expression): boolean {
  return isToast(callee) || (callee.type === "MemberExpression" && isToast(callee.object));
}

/** `toast.error` or `toast.warning`, called or passed along. */
function isErrorToast(node: Expression): boolean {
  if (!isToast(node.object)) return false;
  const property = node.property as Expression;
  return (
    property.type === "Identifier" && (property.name === "error" || property.name === "warning")
  );
}

type Property = { type: string; key?: { type: string; name?: unknown; value?: unknown } };

/** An options property that adds a button: `action` or `cancel`, plain or quoted. */
function isActionProperty(property: Property): boolean {
  if (property.type !== "Property" || property.key === undefined) return false;
  const { key } = property;
  const name = key.type === "Identifier" ? key.name : key.value;
  return name === "action" || name === "cancel";
}

export const noToastAction: Rule = {
  meta: {
    messages: {
      noAction:
        "A toast carries no actions, so no Undo or Cancel: an outcome that needs one stays on the page (docs/design/accessibility-web.md#toasts-and-announcements).",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (!isToastCall(node.callee)) return;
        for (const argument of node.arguments) {
          if (argument.type !== "ObjectExpression") continue;
          for (const property of argument.properties.filter(isActionProperty)) {
            context.report({ node: property, messageId: "noAction" });
          }
        }
      },
    };
  },
};

export const noErrorToast: Rule = {
  meta: {
    messages: {
      noErrorToast:
        "No error toasts anywhere: show the refusal where it happened, inside its dialog or at the top of its section (docs/design/components.md#toast).",
    },
  },
  create(context) {
    return {
      MemberExpression(node) {
        if (isErrorToast(node)) context.report({ node, messageId: "noErrorToast" });
      },
    };
  },
};
