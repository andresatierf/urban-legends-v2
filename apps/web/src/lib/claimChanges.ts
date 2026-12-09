type ClaimFields<EntryId extends string> = { note: string; linkedEntryIds: EntryId[] };

const sameIds = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

/**
 * What a MissionClaim edit sends: only the fields that changed. The note counts
 * as changed when its trimmed text differs and is sent as typed; the links when
 * the set differs, sent whole; the Evidence whenever `storageIds` is given, as
 * the whole kept-plus-new set.
 */
export function claimChanges<EntryId extends string, StorageId>(
  before: { note?: string | undefined; linkedEntryIds: readonly EntryId[] },
  after: ClaimFields<EntryId> & { storageIds?: StorageId[] | undefined },
): Partial<ClaimFields<EntryId> & { storageIds: StorageId[] }> {
  const { note, linkedEntryIds, storageIds } = after;
  return {
    ...(note.trim() !== (before.note ?? "") && { note }),
    ...(!sameIds(linkedEntryIds, before.linkedEntryIds) && { linkedEntryIds }),
    ...(storageIds !== undefined && { storageIds }),
  };
}
