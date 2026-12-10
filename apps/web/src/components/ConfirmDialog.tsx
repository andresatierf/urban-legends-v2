import { AlertDialog } from "@base-ui/react/alert-dialog";
import { m } from "@urban-legends/i18n";
import { useState } from "react";
import { Button, buttonVariants } from "~/components/ui/button";
import {
  dialogBackdrop,
  dialogDescription,
  dialogPopup,
  dialogTitle,
} from "~/components/ui/dialog";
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
        <AlertDialog.Backdrop className={dialogBackdrop} />
        <AlertDialog.Popup className={dialogPopup}>
          <AlertDialog.Title className={dialogTitle}>{title}</AlertDialog.Title>
          <AlertDialog.Description className={dialogDescription}>{body}</AlertDialog.Description>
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
