import { testRule } from "../../src/harness.ts";
import mobile from "../../src/mobile.ts";

testRule("no-accessibility-props", mobile.rules["no-accessibility-props"]!, {
  valid: [
    `<Pressable role="button" aria-label="Claim" aria-disabled />`,
    `<Pressable role="link" accessibilityHint="Opens in your browser" />`,
    `<Text accessibilityLanguage="pt-PT">Olá</Text>`,
    `<View accessible />`,
    `<Pressable role="tab" accessibilityShowsLargeContentViewer accessibilityLargeContentTitle="Home" />`,
  ],
  invalid: [
    { code: `<Pressable accessibilityRole="button" />`, errors: [{ messageId: "ariaInstead" }] },
    {
      code: `<Pressable accessibilityLabel="Claim" accessibilityState={{ disabled: true }} />`,
      errors: [{ messageId: "ariaInstead" }, { messageId: "ariaInstead" }],
    },
    { code: `<Text accessibilityLiveRegion="polite" />`, errors: [{ messageId: "ariaInstead" }] },
  ],
});
