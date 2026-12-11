import { screen, within } from "@testing-library/react";
import { expect } from "vitest";

// A page form's anatomy (docs/design/screens.md#forms-sections-with-side-labels-short-forms-in-a-dialog):
// the PageHeader titles the document, the form is headed sections in order,
// and it ends with the `default` submit, then a `secondary` Cancel back to the parent.

export function expectPageForm({
  title,
  sections,
  submit,
  cancel,
}: {
  title: string;
  sections: string[];
  submit: string;
  /** Where Cancel goes; omitted for a form with no parent to go back to. */
  cancel?: string;
}) {
  const main = within(screen.getByRole("main"));
  expect(document.title).toBe(title);
  const form = main.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
  expect(form.slice(0, sections.length)).toEqual(sections);
  const button = main.getByRole("button", { name: submit });
  expect(button.getAttribute("type")).toBe("submit");
  if (cancel === undefined) return;
  const link = main.getByRole("link", { name: "Cancel" });
  expect(link.getAttribute("href")).toBe(cancel);
  // Submit first, then Cancel.
  expect(button.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
}
