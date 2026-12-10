import { Dialog } from "@base-ui/react/dialog";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { buttonVariants } from "~/components/ui/button";

// Stored Evidence as a thumbnail that opens it full size in a dialog, for an
// Entry's Participations and a MissionClaim alike. Each image's URL comes from
// `evidence.url`, which only a viewer with `viewEvidence` gets.

/** The item open in the viewer: the dialog's title and the image's alt text. */
export type Viewing = { evidenceId: Id<"evidence">; title: string; alt: string };

const popup =
  "fixed top-1/2 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-lg ring-1 ring-foreground/10 outline-none";

export function EvidenceThumbnail({
  evidenceId,
  label,
  onOpen,
}: {
  evidenceId: Id<"evidence">;
  label: string;
  onOpen: () => void;
}) {
  const url = useQuery(api.evidence.url, { evidenceId });
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onOpen}
      className="block size-20 overflow-hidden rounded-md bg-muted ring-1 ring-foreground/10"
    >
      {typeof url === "string" && <img src={url} alt="" className="size-full object-cover" />}
    </button>
  );
}

/** One item of Evidence at full size. */
export function EvidenceViewer({
  viewing,
  onClose,
}: {
  viewing: Viewing | null;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open={viewing !== null} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60" />
        <Dialog.Popup className={`${popup} w-3xl`}>
          {viewing !== null && (
            <>
              <Dialog.Title className="font-heading text-lg font-semibold">
                {viewing.title}
              </Dialog.Title>
              <FullImage evidenceId={viewing.evidenceId} alt={viewing.alt} />
              <div className="flex justify-end">
                <Dialog.Close className={buttonVariants({ variant: "outline" })}>
                  {m["entry.close"]()}
                </Dialog.Close>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FullImage({ evidenceId, alt }: { evidenceId: Id<"evidence">; alt: string }) {
  const url = useQuery(api.evidence.url, { evidenceId });
  if (url === undefined) return <p className="text-muted-foreground">{m["common.loading"]()}</p>;
  return (
    <img
      src={url ?? undefined}
      alt={alt}
      className="max-h-[70vh] w-full rounded-md object-contain"
    />
  );
}
