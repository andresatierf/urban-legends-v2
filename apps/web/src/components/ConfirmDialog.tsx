import { AlertDialog } from "@base-ui/react/alert-dialog";
import { m } from "@urban-legends/i18n";
import { useState } from "react";
import { Button, buttonVariants } from "~/components/ui/button";
import { toastRefusal } from "~/lib/refusal";

type Props = {
  open: boolean;
  title: string;
  body: string;
  /** The action itself, so the button says what confirming does. */
  confirmLabel: string;
  onConfirm: () => Promise<unknown>;
  onClose: () => void;
};

/**
 * Asks before a write that can't be taken back. It closes once the write
 * settles; a refusal is a toast, and the live queries then show what is true.
 */
export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onClose }: Props) {
  const [pending, setPending] = useState(false);

  const confirm = () => {
    setPending(true);
    onConfirm()
      .catch(toastRefusal)
      .finally(() => {
        setPending(false);
        onClose();
      });
  };

  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-md max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-lg ring-1 ring-foreground/10 outline-none">
          <AlertDialog.Title className="font-heading text-lg font-semibold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="text-sm text-muted-foreground">{body}</AlertDialog.Description>
          <div className="flex justify-end gap-2">
            <AlertDialog.Close className={buttonVariants({ variant: "outline" })}>
              {m["common.cancel"]()}
            </AlertDialog.Close>
            <Button onClick={confirm} disabled={pending}>
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
