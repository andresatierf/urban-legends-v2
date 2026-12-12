import web from "../../src/web.ts";
import { testRule } from "../../src/harness.ts";

const rule = web.rules["no-shadow-outside-floating-layers"]!;

testRule("no-shadow-outside-floating-layers", rule, {
  valid: [
    `const x = <div className="rounded-lg border border-border bg-card p-4" />;`,
    `const label = "A shadow of a doubt";`,
  ],
  invalid: [
    {
      code: `const x = <a className="bg-secondary shadow-elevation focus:fixed" />;`,
      errors: [{ messageId: "shadow", data: { token: "shadow-elevation" } }],
    },
    {
      code: `const x = cn("hover:shadow-elevation!", "drop-shadow-sm", "inset-shadow-xs");`,
      errors: [
        { messageId: "shadow", data: { token: "hover:shadow-elevation!" } },
        { messageId: "shadow", data: { token: "drop-shadow-sm" } },
        { messageId: "shadow", data: { token: "inset-shadow-xs" } },
      ],
    },
  ],
});
