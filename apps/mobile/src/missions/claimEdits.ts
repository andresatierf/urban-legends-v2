import type { Id } from "@urban-legends/backend/dataModel";

// Where Edit claim's form starts from the claim. What Save sends is the shared
// `claimChanges` in @urban-legends/domain.

type ClaimFields = { note: string; linkedEntryIds: Id<"entries">[] };

/** The form's fields as the claim has them, and the Evidence shown until Replace evidence. */
export function claimFormStart(claim: {
  note?: string;
  linkedEntries: readonly { entryId: Id<"entries"> }[];
  evidence?: readonly { evidenceId: Id<"evidence"> }[];
}): { initial: ClaimFields; currentEvidenceIds: Id<"evidence">[] } {
  return {
    initial: {
      note: claim.note ?? "",
      linkedEntryIds: claim.linkedEntries.map((entry) => entry.entryId),
    },
    currentEvidenceIds: claim.evidence?.map((item) => item.evidenceId) ?? [],
  };
}
