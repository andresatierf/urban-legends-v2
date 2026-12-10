import { testRule } from "../../src/harness.ts";
import mobile from "../../src/mobile.ts";

const rule = mobile.rules["no-text-capping"]!;
const errors = [{ messageId: "capped" }];

testRule("no-text-capping", rule, {
  valid: [
    "<Text className='font-sans text-body font-regular'>{name}</Text>",
    "<Text style={{ fontVariant: ['tabular-nums'] }}>{points}</Text>",
    "const lines = 2;",
  ],
  invalid: [
    { code: "<Text numberOfLines={1}>{name}</Text>", errors },
    { code: "<Text maxFontSizeMultiplier={1.5}>{label}</Text>", errors },
    // Spread or option objects reach the same props.
    { code: "const props = { numberOfLines: 2 };", errors },
    { code: "<Tabs.Screen options={{ maxFontSizeMultiplier: 1 }} />", errors },
  ],
});
