// No icon-only `<button>` without an `aria-label` (docs/design/enforcement.md#lint), best effort: a
// `button` or `Button` whose children are all icons (an `svg`, or a self-closing capitalised
// component given only presentational props, like a lucide icon) needs `aria-label` or
// `aria-labelledby`. Text, an expression (which may be text) or a spread (which may carry the
// label) lets it through. The IconButton primitive requires its label.
import type { Rule } from "../harness.ts";

type Node = { type: string; [key: string]: unknown };

const BUTTONS = new Set(["button", "Button"]);
const LABELS = new Set(["aria-label", "aria-labelledby"]);
/** The props an icon takes; any other (`user`, `label`…) may render text. */
const ICON_PROPS = new Set([
  "className",
  "aria-hidden",
  "size",
  "strokeWidth",
  "color",
  "data-icon",
]);

function elementName(opening: Node): string | undefined {
  const name = opening.name as Node;
  return name.type === "JSXIdentifier" ? (name.name as string) : undefined;
}

function isIcon(child: Node): boolean {
  if (child.type !== "JSXElement") return false;
  const name = elementName(child.openingElement as Node);
  if (name === "svg") return true;
  const opening = child.openingElement as Node;
  const presentational = (opening.attributes as Node[]).every(
    (attribute) =>
      attribute.type === "JSXAttribute" && ICON_PROPS.has((attribute.name as Node).name as string),
  );
  return (
    name !== undefined &&
    /^[A-Z]/.test(name) &&
    (child.children as Node[]).length === 0 &&
    presentational
  );
}

function isIconOnly(children: Node[]): boolean {
  const content = children.filter(
    (child) => !(child.type === "JSXText" && (child.value as string).trim() === ""),
  );
  return content.length > 0 && content.every(isIcon);
}

function mayBeLabelled(opening: Node): boolean {
  return (opening.attributes as Node[]).some(
    (attribute) =>
      attribute.type === "JSXSpreadAttribute" ||
      LABELS.has(((attribute.name as Node).name as string) ?? ""),
  );
}

export const iconButtonHasLabel: Rule = {
  meta: {
    type: "problem",
    messages: {
      unnamed:
        "An icon-only button needs an `aria-label`: use IconButton, which requires one (docs/design/components.md#iconbutton-web-new).",
    },
  },
  create(context) {
    return {
      JSXElement(node) {
        const element = node as unknown as Node;
        const opening = element.openingElement as Node;
        const name = elementName(opening);
        if (name === undefined || !BUTTONS.has(name)) return;
        if (mayBeLabelled(opening) || !isIconOnly(element.children as Node[])) return;
        context.report({ node, messageId: "unnamed" });
      },
    };
  },
};
