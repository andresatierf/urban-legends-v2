import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import type { ReactElement } from "react";

// docs/design/components.md#tooltip-web-base-ui-new: only on IconButtons, as a visual hint.
// The trigger's `aria-label` carries the name; the Tooltip never holds essential information.

/** Wraps one trigger element (it must forward its ref and props) with a hover and focus hint. */
function Tooltip({ label, children }: { label: string; children: ReactElement }) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner sideOffset={6} className="z-50">
          <TooltipPrimitive.Popup className="rounded-sm bg-popover px-2 py-1 text-caption text-popover-foreground shadow-elevation transition-opacity duration-(--motion-fast) ease-motion data-ending-style:opacity-0 data-starting-style:opacity-0">
            {label}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export { Tooltip };
