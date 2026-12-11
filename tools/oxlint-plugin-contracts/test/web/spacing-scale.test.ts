import web from "../../src/web.ts";
import { testRule } from "../../src/harness.ts";

const rule = web.rules["spacing-scale"]!;

testRule("spacing-scale", rule, {
  valid: [
    `const row = "flex gap-x-4 gap-y-2 py-2 px-3 mt-6 mb-8 p-12 m-0";`,
    `const x = <div className="mx-auto -mt-1 sm:gap-4 hover:px-2 inset-0 top-1/2 left-full" />;`,
    `const x = <li className="min-h-(--row-height) py-(--gap) w-5 h-7 size-10 text-body" />;`,
    `const x = cn("space-y-3", open && "space-x-2");`,
    "const x = `gap-${n} p-4`;",
    `const label = "Top 10 picks";`,
    `const x = <Toaster position={phone ? "bottom-center" : "bottom-right"} />;`,
  ],
  invalid: [
    {
      code: `const x = <div className="flex gap-0.5 py-2" />;`,
      errors: [{ messageId: "offScale", data: { token: "gap-0.5" } }],
    },
    {
      code: `const x = cn("px-1.5 md:mt-5", "-top-1.5");`,
      errors: [
        { messageId: "offScale", data: { token: "px-1.5" } },
        { messageId: "offScale", data: { token: "md:mt-5" } },
        { messageId: "offScale", data: { token: "-top-1.5" } },
      ],
    },
    {
      code: `const x = <div className="p-[7px] gap-x-px" />;`,
      errors: [
        { messageId: "offScale", data: { token: "p-[7px]" } },
        { messageId: "offScale", data: { token: "gap-x-px" } },
      ],
    },
    {
      code: "const x = `mt-10 ${a}`;",
      errors: [{ messageId: "offScale", data: { token: "mt-10" } }],
    },
  ],
});
