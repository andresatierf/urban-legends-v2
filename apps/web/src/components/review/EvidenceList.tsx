import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { EvidenceThumbnail, type Viewing } from "~/components/entries/EvidenceViewer";

type Item = { evidenceId: Id<"evidence">; label: string; title: string };

/** The shown item's Evidence, each thumbnail opening it full size. */
export function EvidenceList({
  items,
  onOpen,
}: {
  items: Item[];
  onOpen: (viewing: Viewing) => void;
}) {
  if (items.length === 0)
    return <p className="text-muted-foreground">{m["review.noEvidence"]()}</p>;
  return (
    <ul className="flex flex-wrap gap-3">
      {items.map(({ evidenceId, label, title }) => (
        <li key={evidenceId}>
          <EvidenceThumbnail
            evidenceId={evidenceId}
            label={label}
            onOpen={() => onOpen({ evidenceId, title, alt: label })}
          />
        </li>
      ))}
    </ul>
  );
}
