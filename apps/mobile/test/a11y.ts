// Shared RNTL helpers for the mobile contract (docs/design/enforcement.md#mobile-automated-checks).
// They assert on props and classes, never layout: Uniwind `className` does nothing under Jest.
import { expect, jest } from "@jest/globals";
import type { screen } from "@testing-library/react-native";
import { announce } from "../src/a11y/announce";

type ReactTestInstance = ReturnType<typeof screen.getByRole>;

/** `el` is a 48pt target: `min-h-12` or a `hitSlop`. */
export function expectTarget(el: ReactTestInstance) {
  const className = String(el.props.className ?? "");
  const tall = /(^|\s)min-h-12(\s|$)/.test(className);
  if (!tall && el.props.hitSlop === undefined) {
    throw new Error(`Expected min-h-12 or a hitSlop on the target, got className "${className}"`);
  }
}

/** `announce()` was called with `message` (test/setup.ts mocks it for every test). */
export function expectAnnounced(message: string) {
  expect(jest.mocked(announce)).toHaveBeenCalledWith(message);
}

/**
 * `el` is disabled with a reason: `aria-disabled` (which React Native reports as a
 * disabled accessibility state), not busy, still focusable, with the reason as its hint.
 */
export function expectDisabledWithReason(el: ReactTestInstance, reason?: string) {
  expect(el.props.accessibilityState).toMatchObject({ disabled: true });
  expect(el.props.accessibilityState?.busy).not.toBe(true);
  expect(el.props.focusable).not.toBe(false);
  const hint = el.props.accessibilityHint;
  expect(typeof hint === "string" && hint !== "").toBe(true);
  if (reason !== undefined) expect(hint).toBe(reason);
}
