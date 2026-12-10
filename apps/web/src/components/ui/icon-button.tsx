import type { ComponentProps, ReactNode } from "react";
import { Button } from "~/components/ui/button";
import { Tooltip } from "~/components/ui/tooltip";

// docs/design/components.md#iconbutton-web-new: a `ghost` Button with a Tooltip and an `aria-label`.
// Only for the icon-only set of principle 6: close, more, back, theme toggle, show/hide password
// and the Inbox bell. `label` is required, so an IconButton always has an accessible name.

type IconButtonProps = Omit<
  ComponentProps<typeof Button>,
  "variant" | "size" | "children" | "aria-label"
> & {
  /** The accessible name, also shown as the Tooltip. */
  label: string;
  icon: ReactNode;
  /** `icon-sm` inside a 40px row. */
  size?: "icon" | "icon-sm";
};

function IconButton({ label, icon, size = "icon", ...props }: IconButtonProps) {
  return (
    <Tooltip label={label}>
      <Button variant="ghost" size={size} aria-label={label} {...props}>
        {icon}
      </Button>
    </Tooltip>
  );
}

export { IconButton };
