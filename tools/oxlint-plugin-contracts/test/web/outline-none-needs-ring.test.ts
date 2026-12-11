import web from "../../src/web.ts";
import { testRule } from "../../src/harness.ts";

const rule = web.rules["outline-none-needs-ring"]!;

testRule("outline-none-needs-ring", rule, {
  valid: [
    `const x = <div className="outline-none data-highlighted:outline-2 data-highlighted:outline-ring" />;`,
    `const x = cn("outline-hidden focus-visible:outline-2", "px-2");`,
    `const x = <a className="focus-visible:outline-2 focus-visible:outline-offset-2" />;`,
  ],
  invalid: [
    {
      code: `const x = <button className="rounded-sm outline-none" />;`,
      errors: [{ messageId: "noRing", data: { token: "outline-none" } }],
    },
    {
      code: 'const x = cn(`focus:outline-hidden ${a}`, "focus-visible:outline-2");',
      errors: [{ messageId: "noRing", data: { token: "focus:outline-hidden" } }],
    },
  ],
});
