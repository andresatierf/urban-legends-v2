// docs/design/principles.md#1-elevation-flat-in-the-page-one-shadow-for-what-floats: only the
// floating-layer components (switched off for them in .oxlintrc.json) carry a shadow.
import { tokenRule } from "./classes.ts";

export default tokenRule(
  "shadow",
  "`{{token}}` puts a shadow on an in-page surface: only floating layers (popover, menu, select list, dialog, sheet, toast) get `shadow-elevation` (docs/design/principles.md#1-elevation-flat-in-the-page-one-shadow-for-what-floats).",
  (u) => /^(?:drop-|inset-|text-)?shadow-\S+$/.test(u),
);
