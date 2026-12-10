import { AccessibilityInfo } from "react-native";

/**
 * Speaks the result of what the user just did, on both platforms
 * (docs/design/accessibility-mobile.md#announcements). Live regions are not
 * relied on: they are Android-only and silent for newly mounted nodes. Never for
 * changes the user didn't cause, such as live data.
 */
export function announce(message: string) {
  AccessibilityInfo.announceForAccessibility(message);
}
