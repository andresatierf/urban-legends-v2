// Shell queries by role and name (docs/design/accessibility-mobile.md#tab-bar-and-header).
import type { screen as Screen } from "@testing-library/react-native";
import { within } from "expo-router/testing-library";

type Screen = typeof Screen;

// iOS names a tab "Home, tab, 1 of 5" on a button, as React Navigation does, since
// VoiceOver doesn't voice the `tab` role; Android uses the `tab` role and the label.
// jest-expo runs as iOS.
const tabName = (label: string) => new RegExp(`^${label}, tab, \\d+ of \\d+$`);

/** The tab labelled `label`, or null when the tab bar doesn't show it. */
export const queryTab = (screen: Screen, label: string) =>
  screen.queryByRole("button", { name: tabName(label) });

export const findTab = (screen: Screen, label: string) =>
  screen.findByRole("button", { name: tabName(label) });

/** The labels of the tabs shown, in order. */
export const tabLabels = (screen: Screen) =>
  screen
    .getAllByRole("button", { name: /, tab, \d+ of \d+$/ })
    .map((tab) => String(tab.props.accessibilityLabel).split(", tab, ")[0]);

/** The bell's unread badge text, hidden from the screen reader, or null when it shows none. */
export function bellBadge(screen: Screen) {
  const bell = screen.getByRole("link", { name: /^Inbox/ });
  const badge = within(bell).queryByText(/^\d+\+?$/, { includeHiddenElements: true });
  return badge === null ? null : String(badge.props.children);
}
