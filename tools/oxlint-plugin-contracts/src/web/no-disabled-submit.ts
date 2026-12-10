import type { Rule } from "../harness.ts";

// docs/design/accessibility-web.md#forms: Submit is never disabled for validation, so a
// refused submit can move focus to the first invalid field. Native `disabled` is allowed
// only while the request is in flight, written as a `pending` flag.

type Visitor = ReturnType<NonNullable<Rule["create"]>>;
type OpeningElement = Parameters<NonNullable<Visitor["JSXOpeningElement"]>>[0];
type AttributeItem = OpeningElement["attributes"][number];
type Attribute = Extract<AttributeItem, { type: "JSXAttribute" }>;
type Value = Attribute["value"];

const IN_FLIGHT = /^(is)?pending$/i;

const attribute = (element: OpeningElement, name: string) =>
  element.attributes.find(
    (item): item is Attribute => item.type === "JSXAttribute" && item.name.name === name,
  );

/** The string an attribute holds, whether written `"x"` or `{"x"}`. */
function literal(value: Value | undefined): unknown {
  if (value?.type === "Literal") return value.value;
  if (value?.type === "JSXExpressionContainer" && value.expression.type === "Literal") {
    return value.expression.value;
  }
  return undefined;
}

/** `pending`, `isPending`, `state.pending`: a flag that only says a request is in flight. */
function isPendingFlag(value: Value): boolean {
  if (value?.type !== "JSXExpressionContainer") return false;
  const { expression } = value;
  if (expression.type === "Identifier") return IN_FLIGHT.test(expression.name);
  if (expression.type === "MemberExpression" && expression.property.type === "Identifier") {
    return IN_FLIGHT.test(expression.property.name);
  }
  return false;
}

export const noDisabledSubmit: Rule = {
  meta: {
    type: "problem",
    messages: {
      disabledSubmit:
        "Submit is never disabled for validation: keep it enabled and focus the first invalid field on submit. Disable it only while its request is pending (`disabled={pending}`). See docs/design/accessibility-web.md#forms.",
    },
  },
  create(context) {
    return {
      JSXOpeningElement(element) {
        if (literal(attribute(element, "type")?.value) !== "submit") return;
        const disabled = attribute(element, "disabled");
        if (disabled === undefined || isPendingFlag(disabled.value)) return;
        context.report({ node: disabled, messageId: "disabledSubmit" });
      },
    };
  },
};
