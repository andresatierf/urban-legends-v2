import { useEffect } from "react";
import { AccessibilityInfo } from "react-native";
import { Uniwind } from "uniwind";

// iOS Bold Text doesn't reach custom font families, so text steps up one weight
// within the two of principle 8 (docs/design/accessibility-mobile.md#bold-text):
// `--weight-regular`, which `font-regular` reads, takes semibold's value, and
// semibold stays. The values are tokens.css's `--weight-regular` and
// `--weight-semibold`. Android has no such setting and always reports off.
const REGULAR = 400;
const SEMIBOLD = 600;

function applyBoldText(enabled: boolean) {
  for (const theme of Uniwind.themes) {
    Uniwind.updateCSSVariables(theme, { "--weight-regular": enabled ? SEMIBOLD : REGULAR });
  }
}

/** Follows the iOS Bold Text setting for as long as the caller is mounted. */
export function useBoldText() {
  useEffect(() => {
    let current = true;
    void AccessibilityInfo.isBoldTextEnabled().then((enabled) => {
      if (current) applyBoldText(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener("boldTextChanged", applyBoldText);
    return () => {
      current = false;
      subscription.remove();
    };
  }, []);
}
