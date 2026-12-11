import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Dialog, DialogClose } from "~/components/ui/dialog";
import { userName } from "~/components/UserIdentity";
import { cn } from "~/lib/utils";

// Stored Evidence as a thumbnail that opens it full size in a dialog, for an
// Entry's Participations and a MissionClaim alike. Each image's URL comes from
// `evidence.url`, which only a viewer with `viewEvidence` gets.

/** The item open in the viewer: the dialog's title and the image's alt text. */
export type Viewing = { evidenceId: Id<"evidence">; title: string; alt: string };

export function EvidenceThumbnail({
  evidenceId,
  label,
  onOpen,
  className,
}: {
  evidenceId: Id<"evidence">;
  label: string;
  onOpen: () => void;
  /** The size; a fixed 80px square unless a grid sizes it. */
  className?: string;
}) {
  const url = useQuery(api.evidence.url, { evidenceId });
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onOpen}
      className={cn(
        "block size-20 overflow-hidden rounded-sm border border-border bg-muted hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      {typeof url === "string" && <img src={url} alt="" className="size-full object-cover" />}
    </button>
  );
}

/** One item in an EvidenceGrid: the thumbnail's label, its viewer title, and its owner's name. */
type EvidenceItem = {
  evidenceId: Id<"evidence">;
  label: string;
  title: string;
  owner?: string;
};

/**
 * An Entry's Evidence, every member's in turn, labelled and captioned with its
 * owner. A Participation without `evidenceIds` (a viewer who may not see it)
 * adds none.
 */
export function entryEvidenceItems(
  participations: { user: Parameters<typeof userName>[0]; evidenceIds?: Id<"evidence">[] }[],
): EvidenceItem[] {
  return participations.flatMap((p) => {
    const name = userName(p.user);
    return (p.evidenceIds ?? []).map((evidenceId, i) => ({
      evidenceId,
      label: m["entry.evidenceItem"]({ index: i + 1, name }),
      title: m["entry.evidenceFrom"]({ name }),
      owner: name,
    }));
  });
}

/**
 * docs/design/screens.md#detail-pages-one-column: all of a detail page's
 * Evidence in one grid of thumbnails, each captioned with its owner.
 */
export function EvidenceGrid({
  items,
  onView,
}: {
  items: EvidenceItem[];
  onView: (viewing: Viewing) => void;
}) {
  return (
    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
      {items.map((item) => (
        <li key={item.evidenceId}>
          <figure className="flex flex-col gap-1">
            <EvidenceThumbnail
              evidenceId={item.evidenceId}
              label={item.label}
              className="aspect-square size-auto w-full"
              onOpen={() =>
                onView({ evidenceId: item.evidenceId, title: item.title, alt: item.label })
              }
            />
            {item.owner !== undefined && (
              <figcaption className="text-caption break-words text-muted-foreground">
                {item.owner}
              </figcaption>
            )}
          </figure>
        </li>
      ))}
    </ul>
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
