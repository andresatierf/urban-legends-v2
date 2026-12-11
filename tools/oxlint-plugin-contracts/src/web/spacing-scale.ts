// docs/design/tokens.md#scales: spacing has no tokens; Tailwind's 4px grid is limited to steps
// 1, 2, 3, 4, 6, 8 and 12 by this rule (docs/design/enforcement.md#lint).
import { tokenRule } from "./classes.ts";

const SPACING =
  /^-?(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end|scroll-[mp][xytrblse]?)-(.+)$/;
const STEPS = new Set(["0", "1", "2", "3", "4", "6", "8", "12"]);
// A spacing value: a number, `px` or an arbitrary `[...]`; anything else (`bottom-right`) is a word.
const VALUE = /^(?:\d+(?:\.\d+)?|px|\[.+\])$/;

function offScale(utility: string): boolean {
  const match = SPACING.exec(utility);
  if (match === null) return false;
  const value = match[1]!;
  return VALUE.test(value) && !STEPS.has(value);
}

export default tokenRule(
  "offScale",
  "Spacing `{{token}}` is off the 4px scale: use steps 1, 2, 3, 4, 6, 8 or 12, never an arbitrary value (docs/design/tokens.md#scales).",
  offScale,
);
