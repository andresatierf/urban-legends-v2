import { testRule } from "../../src/harness.ts";
import mobile from "../../src/mobile.ts";

testRule("announce-through-helper", mobile.rules["announce-through-helper"]!, {
  valid: [
    `announce("Entry recorded");`,
    `AccessibilityInfo.isBoldTextEnabled();`,
    {
      code: `AccessibilityInfo.announceForAccessibility(message);`,
      filename: "apps/mobile/src/a11y/announce.ts",
    },
  ],
  invalid: [
    {
      code: `AccessibilityInfo.announceForAccessibility("Saved");`,
      errors: [{ messageId: "useAnnounce" }],
    },
    {
      code: `AccessibilityInfo.announceForAccessibilityWithOptions("Saved", { queue: true });`,
      errors: [{ messageId: "useAnnounce" }],
    },
  ],
});
