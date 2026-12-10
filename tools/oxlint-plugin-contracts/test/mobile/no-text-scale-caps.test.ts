import { testRule } from "../../src/harness.ts";
import mobile from "../../src/mobile.ts";

testRule("no-text-scale-caps", mobile.rules["no-text-scale-caps"]!, {
  valid: [
    `<Text className="shrink">A long Team name</Text>`,
    `<Text allowFontScaling>3</Text>`,
    `<Text style={{ fontVariant: ["tabular-nums"] }}>{points}</Text>`,
    `const lines = 2;`,
  ],
  invalid: [
    { code: `<Text numberOfLines={1}>Night Owls</Text>`, errors: [{ messageId: "noCap" }] },
    { code: `<Text maxFontSizeMultiplier={1.5}>3</Text>`, errors: [{ messageId: "noCap" }] },
    // Spread props and option objects reach the same props.
    { code: `const props = { numberOfLines: 2 };`, errors: [{ messageId: "noCap" }] },
    {
      code: `<Tabs.Screen options={{ maxFontSizeMultiplier: 1 }} />`,
      errors: [{ messageId: "noCap" }],
    },
  ],
});
