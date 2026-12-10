// The web contract rules (docs/design/enforcement.md#lint), switched on for apps/web in .oxlintrc.json.
// Each rule lands with the ticket that builds the code it guards, with its test in test/web/<rule>.test.ts.
import type { ContractsPlugin } from "./plugin.ts";
import { noDisabledSubmit } from "./web/no-disabled-submit.ts";
import spacingScale from "./web/spacing-scale.ts";
import { noErrorToast, noToastAction } from "./web/toasts.ts";

export default {
  meta: { name: "contracts-web" },
  rules: {
    "no-disabled-submit": noDisabledSubmit,
    "no-error-toast": noErrorToast,
    "no-toast-action": noToastAction,
    "spacing-scale": spacingScale,
  },
} satisfies ContractsPlugin;
