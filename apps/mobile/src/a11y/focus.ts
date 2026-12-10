import { type RefObject } from "react";
import { AccessibilityInfo, type View } from "react-native";

/**
 * Moves the screen reader's focus to `ref`'s view
 * (docs/design/accessibility-mobile.md#screen-reader-focus): an InlineAlert that
 * appears, the target of a scroll-to, the next row after a removal.
 */
export function focusAccessibility(ref: RefObject<View | null>) {
  if (ref.current !== null) AccessibilityInfo.sendAccessibilityEvent(ref.current, "focus");
}
