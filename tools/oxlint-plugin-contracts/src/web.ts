// The web contract rules (docs/design/enforcement.md#lint), switched on for apps/web in .oxlintrc.json.
// Each rule lands with the ticket that builds the code it guards, with its test in test/web/<rule>.test.ts.
import type { ContractsPlugin } from "./plugin.ts";
import { iconButtonHasLabel } from "./web/icon-button-has-label.ts";

export default {
  meta: { name: "contracts-web" },
  rules: {
    "icon-button-has-label": iconButtonHasLabel,
  },
} satisfies ContractsPlugin;
