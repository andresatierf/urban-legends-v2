// The web contract rules (docs/design/enforcement.md#lint), switched on for apps/web in .oxlintrc.json.
// Each rule lands with the ticket that builds the code it guards, with its test in test/web/<rule>.test.ts.
import type { ContractsPlugin } from "./plugin.ts";
import { iconButtonHasLabel } from "./web/icon-button-has-label.ts";
import { noDisabledSubmit } from "./web/no-disabled-submit.ts";
import { noFocusAlpha, outlineNoneNeedsRing } from "./web/focus.ts";
import noShadow from "./web/no-shadow.ts";
import spacingScale from "./web/spacing-scale.ts";
import { noErrorToast, noToastAction } from "./web/toasts.ts";

export default {
  meta: { name: "contracts-web" },
  rules: {
    "icon-button-has-label": iconButtonHasLabel,
    "no-disabled-submit": noDisabledSubmit,
    "no-error-toast": noErrorToast,
    "no-focus-alpha": noFocusAlpha,
    "no-shadow-outside-floating-layers": noShadow,
    "no-toast-action": noToastAction,
    "outline-none-needs-ring": outlineNoneNeedsRing,
    "spacing-scale": spacingScale,
  },
} satisfies ContractsPlugin;
