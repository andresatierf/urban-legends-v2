import { Menu as BaseMenu } from "@base-ui/react/menu";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "~/lib/utils";

// The Menu (docs/design/components.md#menu-web-base-ui-restyled): a floating
// layer on --popover with --elevation. A highlighted item gets a neutral tint and
// the 2px ring inset, danger-coloured on a destructive item
// (docs/design/accessibility-web.md#focus-indicator). Base UI owns the keyboard
// model, Esc, and focus returning to the trigger.

/** The positioned popup, below its trigger. */
export function MenuPopup({
  align = "start",
  label,
  children,
}: {
  align?: "start" | "end";
  /** Names the menu when its trigger's text doesn't say what it holds. */
  label?: string;
  children: ReactNode;
}) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner sideOffset={4} align={align} className="z-50">
        <BaseMenu.Popup
          aria-label={label}
          className="max-h-(--available-height) min-w-44 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-elevation outline-none"
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

/** One item; `destructive` for Remove and the like. */
export function MenuItem({
  destructive = false,
  ...props
}: Omit<ComponentProps<typeof BaseMenu.Item>, "className"> & { destructive?: boolean }) {
  return (
    <BaseMenu.Item
      className={cn(
        "flex min-h-(--row-height) cursor-default items-center rounded-sm px-2 text-body outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-2 data-highlighted:-outline-offset-2 data-highlighted:outline-ring data-highlighted:outline-solid",
        destructive &&
          "text-destructive data-highlighted:text-destructive data-highlighted:outline-ring-danger",
      )}
      {...props}
    />
  );
}

export function MenuGroupLabel({ children }: { children: ReactNode }) {
  return (
    <BaseMenu.GroupLabel className="px-2 py-1 text-caption text-muted-foreground">
      {children}
    </BaseMenu.GroupLabel>
  );
}

export function MenuSeparator() {
  return <BaseMenu.Separator className="my-1 h-px bg-border" />;
}
