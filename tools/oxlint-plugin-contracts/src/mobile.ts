// The mobile contract rules (docs/design/enforcement.md#lint), switched on for apps/mobile in .oxlintrc.json.
// Each rule lands with the ticket that builds the code it guards, with its test in test/mobile/<rule>.test.ts.
import type { ContractsPlugin } from "./plugin.ts";

export default {
  meta: { name: "contracts-mobile" },
  rules: {},
} satisfies ContractsPlugin;
