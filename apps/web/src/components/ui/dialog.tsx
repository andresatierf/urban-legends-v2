import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { m } from "@urban-legends/i18n";
import { type ReactNode, useState } from "react";
import { Button, buttonVariants } from "~/components/ui/button";
import { cn } from "~/lib/utils";

// The one modal frame (docs/design/components.md#overlays): Dialog, and the
// ConfirmDialog and Drawer built on the same classes and focus rules
// (docs/design/accessibility-web.md#dialogs).

export const overlayBackdrop =
  "fixed inset-0 z-40 bg-scrim transition-opacity duration-(--motion-base) ease-motion data-ending-style:opacity-0 data-starting-style:opacity-0";
const popupFrame =
  "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-lg border border-border bg-popover p-6 text-popover-foreground shadow-elevation outline-none";
const widths = { sm: "w-sm", md: "w-md", wide: "w-3xl" } as const;
export const dialogPopup = (size: keyof typeof widths) => cn(popupFrame, widths[size]);
export const dialogTitle = "text-title font-semibold";
export const dialogDescription = "text-body text-muted-foreground";

/**
 * Where focus goes when an overlay closes: back to what had it when the overlay
 * opened; once that is gone but its list row stays (a row action the write
 * used up), that row's first control, or the row itself; once the row is gone
 * too (a removed row, a step that moved on), the page `h1`. Never `<body>`.
 * Pass the result as the popup's `finalFocus`.
 */
export function useReturnFocus(open: boolean) {
  const [opener, setOpener] = useState<{ element: Element | null; row: HTMLElement | null }>({
    element: null,
    row: null,
  });
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    // Read while rendering the open state, before the popup moves focus into itself.
    if (open) {
      const element = document.activeElement;
      setOpener({ element, row: element?.closest("li") ?? null });
    }
  }
  return (): HTMLElement | boolean => {
    const { element } = opener;
    if (element instanceof HTMLElement && element.isConnected && element !== document.body) {
      return element;
    }
    const row = survivingRow(opener.row);
    if (row !== null) return row;
    const heading = document.querySelector<HTMLElement>("main h1");
    if (heading === null) return true;
    heading.tabIndex = -1;
    return heading;
  };
}

// The opener's list row while it is still on the page: its first control, else the row.
function survivingRow(row: HTMLElement | null): HTMLElement | null {
  if (row === null || !row.isConnected) return null;
  const control = row.querySelector<HTMLElement>("a[href], button:not([disabled])");
  if (control !== null) return control;
  row.tabIndex = -1;
  return row;
}

/**
 * Esc and Close always dismiss; a click outside only while nothing has been
 * typed or picked, so a stray click never throws away unsaved input.
 */
function useDismissal(open: boolean, onOpenChange: (open: boolean) => void) {
  const [dirty, setDirty] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    setDirty(false);
  }
  return {
    markDirty: () => setDirty(true),
    onOpenChange: (next: boolean, details: { reason: string }) => {
      if (!next && dirty && details.reason === "outside-press") return;
      onOpenChange(next);
    },
  };
}

/**
 * A titled modal: a form dialog (its first field takes focus) or a viewer.
 * `trigger` adds the button that opens it, styled by `triggerStyle` and named
 * by `triggerName` when its visible label leans on its row (a ListRow's inline
 * action); without one the caller opens it through `open`. Base UI mounts the popup only while it is open, so a form
 * inside starts afresh every time.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  trigger,
  triggerStyle,
  triggerName,
  size = "md",
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  trigger?: string;
  triggerStyle?: Parameters<typeof buttonVariants>[0];
  triggerName?: string;
  size?: keyof typeof widths;
  children: ReactNode;
}) {
  const finalFocus = useReturnFocus(open);
  const dismissal = useDismissal(open, onOpenChange);
  return (
    <BaseDialog.Root open={open} onOpenChange={dismissal.onOpenChange}>
      {trigger !== undefined && (
        <BaseDialog.Trigger aria-label={triggerName} className={buttonVariants(triggerStyle)}>
          {trigger}
        </BaseDialog.Trigger>
      )}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={overlayBackdrop} />
        <BaseDialog.Popup
          className={dialogPopup(size)}
          finalFocus={finalFocus}
          onChange={dismissal.markDirty}
          onInput={dismissal.markDirty}
        >
          <BaseDialog.Title className={dialogTitle}>{title}</BaseDialog.Title>
          {description !== undefined && (
            <BaseDialog.Description className={dialogDescription}>
              {description}
            </BaseDialog.Description>
          )}
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/**
 * A dialog's footer: Cancel first, then the submit button, closing the dialog
 * they sit in. Submit is never disabled for validation, only while its request
 * is `pending`.
 */
export function DialogActions({ submit, pending }: { submit: string; pending: boolean }) {
  return (
    <div className="flex justify-end gap-2">
      <DialogClose>{m["common.cancel"]()}</DialogClose>
      <Button type="submit" disabled={pending}>
        {submit}
      </Button>
    </div>
  );
}

/** A secondary button that closes the dialog it sits in. */
export function DialogClose({ children }: { children: ReactNode }) {
  return (
    <BaseDialog.Close type="button" className={buttonVariants({ variant: "secondary" })}>
      {children}
    </BaseDialog.Close>
  );
}
