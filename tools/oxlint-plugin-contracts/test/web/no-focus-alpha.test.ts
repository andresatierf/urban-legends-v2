import web from "../../src/web.ts";
import { testRule } from "../../src/harness.ts";

const rule = web.rules["no-focus-alpha"]!;

testRule("no-focus-alpha", rule, {
  valid: [
    `const x = <a className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />;`,
    `const x = cn("ring-2 ring-ring outline-ring-danger", "bg-foreground/10");`,
    `const label = "ring 1/2 of the outline";`,
  ],
  invalid: [
    {
      code: `const x = <img className="size-20 ring-1 ring-foreground/10" />;`,
      errors: [{ messageId: "alpha", data: { token: "ring-foreground/10" } }],
    },
    {
      code: 'const x = cn(`focus-visible:outline-ring/50 ${a}`, "ring-offset-background/40");',
      errors: [
        { messageId: "alpha", data: { token: "focus-visible:outline-ring/50" } },
        { messageId: "alpha", data: { token: "ring-offset-background/40" } },
      ],
    },
  ],
});
