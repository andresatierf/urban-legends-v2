import { AlertDialog } from "@base-ui/react/alert-dialog";
import { m } from "@urban-legends/i18n";
import { type ReactNode, useRef, useState } from "react";
import { Button, buttonVariants } from "~/components/ui/button";
import {
  dialogDescription,
  dialogPopup,
  dialogTitle,
  overlayBackdrop,
  useReturnFocus,
} from "~/components/ui/dialog";
import { useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";

type Props = {
  open: boolean;
  title: string;
  body: string;
  /** What else to weigh before confirming, below the body. */
  children?: ReactNode;
  /** The action itself, so the button says what confirming does. */
  confirmLabel: string;
  /** A write that removes or ends something: the one place the destructive fill is allowed. */
  destructive?: boolean;
  onConfirm: () => Promise<unknown>;
  /** The words for a refusal, when the domain's own message needs more context. */
  refusalText?: (error: unknown) => string;
  onClose: () => void;
};

/**
 * Asks before a write that can't be taken back (docs/design/components.md#overlays).
 * Cancel comes first and takes focus. It closes once the write goes through; a
 * refusal stays inside it as an alert, and the dialog stays open.
 */
export function ConfirmDialog({
  open,
  title,
  body,
  children,
  confirmLabel,
  destructive = false,
  onConfirm,
  refusalText,
  onClose,
}: Props) {
  const [pending, setPending] = useState(false);
  const { refused, refuse, clear } = useRefusal(refusalText);
  const cancel = useRef<HTMLButtonElement>(null);
  const finalFocus = useReturnFocus(open);

  const confirm = () => {
    setPending(true);
    clear();
    onConfirm()
      .then(onClose, refuse)
      .finally(() => setPending(false));
  };

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => !next && onClose()}
      onOpenChangeComplete={(next) => !next && clear()}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={overlayBackdrop} />
        <AlertDialog.Popup
          className={dialogPopup("sm")}
          initialFocus={cancel}
          finalFocus={finalFocus}
        >
          <AlertDialog.Title className={dialogTitle}>{title}</AlertDialog.Title>
          <AlertDialog.Description className={dialogDescription}>{body}</AlertDialog.Description>
          {children}
          <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
          <div className="flex justify-end gap-2">
            <AlertDialog.Close ref={cancel} className={buttonVariants({ variant: "secondary" })}>
              {m["common.cancel"]()}
            </AlertDialog.Close>
            <Button
              variant={destructive ? "destructive" : "default"}
              onClick={confirm}
              disabled={pending}
            >
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
