import { fireEvent, screen, waitFor } from "@testing-library/react";
import { expect } from "vitest";

// Base UI's checkboxes and radios are ARIA widgets, not native inputs: their
// state is `aria-checked` ("true", "false" or "mixed").

export function checkedOf(element: HTMLElement): boolean | "mixed" {
  const state = element.getAttribute("aria-checked");
  return state === "mixed" ? "mixed" : state === "true";
}

/** What a screen reader reads after the name: the texts `aria-describedby` points at. */
export function descriptionOf(element: Element) {
  return (element.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? "")
    .join(" ");
}

/**
 * After a refused submit: focus is on `control`, which is invalid and reads
 * `error` (docs/design/accessibility-web.md#forms).
 */
export function expectInvalidFocus(control: HTMLElement, error: string) {
  if (document.activeElement !== control) throw new Error(`focus is not on the invalid field`);
  if (control.getAttribute("aria-invalid") !== "true") throw new Error("the field is not invalid");
  if (!descriptionOf(control).includes(error)) {
    throw new Error(`the field reads "${descriptionOf(control)}", not "${error}"`);
  }
}

/**
 * Opens a Base UI Select from its trigger (role `combobox`) and picks the
 * option named `label`. Base UI ignores a click in the instant its popup opens,
 * so the pick is retried until the popup closes.
 */
export async function chooseOption(trigger: HTMLElement, label: string) {
  fireEvent.click(trigger);
  const option = await screen.findByRole("option", { name: label });
  await waitFor(() => {
    fireEvent.click(option);
    if (trigger.getAttribute("aria-expanded") === "true") throw new Error("still open");
  });
}

/** The option names a Base UI Select offers, read by opening it and closing it again. */
export async function optionNamesOf(trigger: HTMLElement) {
  fireEvent.click(trigger);
  const options = await screen.findAllByRole("option");
  const names = options.map((option) => option.textContent);
  fireEvent.keyDown(document.activeElement ?? trigger, { key: "Escape" });
  await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("false"));
  return names;
}

/** The text on screen: `textContent` without what only a screen reader gets (`sr-only`). */
export function visibleText(element: Element): string {
  const copy = element.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll(".sr-only")) hidden.remove();
  return copy.textContent ?? "";
}
