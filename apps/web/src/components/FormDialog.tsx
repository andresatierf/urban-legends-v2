import { Dialog } from "@base-ui/react/dialog";
import { m } from "@urban-legends/i18n";
import type { FormEvent, ReactNode } from "react";
import { Button, buttonVariants } from "~/components/ui/button";
import { InlineAlert } from "~/components/ui/inline-alert";

const popup =
  "fixed top-1/2 left-1/2 z-50 flex w-md max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-elevation ring-1 ring-foreground/10 outline-none";

/**
 * A modal form: its fields, the refusal it last met, then Cancel and submit.
 * Closing it any way calls `onClose`, which resets the caller's form state.
 */
export function FormDialog({
  open,
  onClose,
  title,
  onSubmit,
  error,
  submitLabel,
  pending,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  onSubmit: (event: FormEvent) => Promise<void>;
  error: string | null;
  submitLabel: string;
  /** A request is in flight: the one time Submit is natively disabled. */
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-scrim" />
        <Dialog.Popup className={popup}>
          <Dialog.Title className="text-title font-semibold">{title}</Dialog.Title>
          <form
            noValidate
            onSubmit={(event) => void onSubmit(event)}
            className="flex flex-col gap-4"
          >
            {children}
            {error !== null && <InlineAlert focus>{error}</InlineAlert>}
            <div className="flex justify-end gap-2">
              <Dialog.Close className={buttonVariants({ variant: "outline" })}>
                {m["common.cancel"]()}
              </Dialog.Close>
              <Button type="submit" disabled={pending}>
                {submitLabel}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
