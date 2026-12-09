import type { Id } from "@urban-legends/backend/dataModel";

// Edit claim's form: where it starts from the claim, and what Save sends.

type ClaimFields = { note: string; linkedEntryIds: Id<"entries">[] };
type Submission = ClaimFields & { storageIds?: Id<"_storage">[] };

/** The form's fields as the claim has them, and the Evidence shown until Replace evidence. */
export function claimFormStart(claim: {
  note?: string;
  linkedEntries: readonly { entryId: Id<"entries"> }[];
  evidence?: readonly { evidenceId: Id<"evidence"> }[];
}): { initial: ClaimFields; currentEvidenceIds: Id<"evidence">[] } {
  return {
    initial: { note: claim.note ?? "", linkedEntryIds: claim.linkedEntries.map((entry) => entry.entryId) },
    currentEvidenceIds: claim.evidence?.map((item) => item.evidenceId) ?? [],
  };
}

/** Only what Save changed: the note, the set of links (in any order), and a new Evidence set once picked. */
export function claimChanges(initial: ClaimFields, { note, linkedEntryIds, storageIds }: Submission): Partial<Submission> {
  return {
    ...(note !== initial.note && { note }),
    ...(!sameEntries(linkedEntryIds, initial.linkedEntryIds) && { linkedEntryIds }),
    ...(storageIds !== undefined && { storageIds }),
  };
}

function sameEntries(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((id) => b.includes(id));
}
