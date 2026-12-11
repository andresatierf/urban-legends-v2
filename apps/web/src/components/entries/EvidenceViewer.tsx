import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Dialog, DialogClose } from "~/components/ui/dialog";

// Stored Evidence as a thumbnail that opens it full size in a dialog, for an
// Entry's Participations and a MissionClaim alike. Each image's URL comes from
// `evidence.url`, which only a viewer with `viewEvidence` gets.

/** The item open in the viewer: the dialog's title and the image's alt text. */
export type Viewing = { evidenceId: Id<"evidence">; title: string; alt: string };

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
      className="block size-20 overflow-hidden rounded-sm bg-muted ring-1 ring-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {typeof url === "string" && <img src={url} alt="" className="size-full object-cover" />}
    </button>
  );
}

/** One item of Evidence at full size; Close is its only control, so it takes focus. */
export function EvidenceViewer({
  viewing,
  onClose,
}: {
  viewing: Viewing | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={viewing !== null}
      onOpenChange={(next) => !next && onClose()}
      title={viewing?.title ?? ""}
      size="wide"
    >
      {viewing !== null && <FullImage evidenceId={viewing.evidenceId} alt={viewing.alt} />}
      <div className="flex justify-end">
        <DialogClose>{m["common.close"]()}</DialogClose>
      </div>
    </Dialog>
  );
}

function FullImage({ evidenceId, alt }: { evidenceId: Id<"evidence">; alt: string }) {
  const url = useQuery(api.evidence.url, { evidenceId });
  if (url === undefined) return <p className="text-muted-foreground">{m["common.loading"]()}</p>;
  return (
    <img
      src={url ?? undefined}
      alt={alt}
      className="max-h-[70vh] w-full rounded-sm object-contain"
    />
  );
}
