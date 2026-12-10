import { AccessibilityInfo } from "react-native";

/**
 * The one way to announce the result of what the user just did
 * (docs/design/accessibility-mobile.md#announcements): VoiceOver and TalkBack
 * both speak it. Never for changes the user didn't cause.
 */
export function announce(message: string) {
  AccessibilityInfo.announceForAccessibility(message);
}
