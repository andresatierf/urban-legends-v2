import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { m } from "@urban-legends/i18n";
import { X } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { buttonVariants } from "~/components/ui/button";
import { overlayBackdrop, useReturnFocus } from "~/components/ui/dialog";

/**
 * The shell's modal Drawer on --scrim (docs/design/components.md#overlays): the
 * rail from the left, with a visible Close. It opens with focus on the current
 * section's link and returns focus to whichever button opened it
 * (docs/design/accessibility-web.md#skip-link-and-shell-order). When it closes because a link in
 * it changed the route, `returnFocus` is off: the route change focuses the new page's `h1`.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  returnFocus = true,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The drawer's accessible name. */
  title: string;
  returnFocus?: boolean;
  children: ReactNode;
}) {
  const popup = useRef<HTMLDivElement>(null);
  const finalFocus = useReturnFocus(open);
  const current = () => popup.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? true;

  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={`${overlayBackdrop} lg:hidden`} />
        <BaseDialog.Popup
          ref={popup}
          initialFocus={current}
          finalFocus={returnFocus ? finalFocus : false}
          className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-background text-foreground shadow-elevation outline-none lg:hidden"
        >
          <div className="flex justify-end px-3 py-2">
            <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>
            <BaseDialog.Close className={buttonVariants({ variant: "ghost", size: "sm" })}>
              <X aria-hidden="true" />
              {m["common.close"]()}
            </BaseDialog.Close>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
