import { Dialog } from "@base-ui/react/dialog";
import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";
import { Button, buttonVariants } from "~/components/ui/button";

// The one centred dialog frame every modal shares. ConfirmDialog builds on
// Base UI's AlertDialog, so it takes the class names; every other dialog is a
// FormDialog.

export const dialogBackdrop = "fixed inset-0 z-40 bg-scrim";
export const dialogPopup =
  "fixed top-1/2 left-1/2 z-50 flex w-md max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-elevation ring-1 ring-foreground/10 outline-none";
export const dialogTitle = "text-title font-semibold";
export const dialogDescription = "text-body text-muted-foreground";

/**
 * A titled dialog around a form. `trigger` adds the button that opens it;
 * without one the caller opens it through `open`. Base UI mounts the popup only
 * while it is open, so a form inside starts afresh every time.
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  trigger,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  trigger?: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger !== undefined && (
        <Dialog.Trigger className={buttonVariants()}>{trigger}</Dialog.Trigger>
      )}
      <Dialog.Portal>
        <Dialog.Backdrop className={dialogBackdrop} />
        <Dialog.Popup className={dialogPopup}>
          <Dialog.Title className={dialogTitle}>{title}</Dialog.Title>
          {description !== undefined && (
            <Dialog.Description className={dialogDescription}>{description}</Dialog.Description>
          )}
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/**
 * Cancel and a submit button, closing the dialog they sit in. Submit is never
 * disabled for validation, only while its request is `pending`.
 */
export function DialogActions({ submit, pending }: { submit: string; pending: boolean }) {
  return (
    <div className="flex justify-end gap-2">
      <Dialog.Close type="button" className={buttonVariants({ variant: "outline" })}>
        {m["common.cancel"]()}
      </Dialog.Close>
      <Button type="submit" disabled={pending}>
        {submit}
      </Button>
    </div>
  );
}
