import type { EntryDraft } from "./EntryFields";

/**
 * What Edit Entry's Save sends: only the fields the draft changed from the Entry
 * as loaded, or undefined when it changed nothing. The server trims the
 * description, so whitespace alone is no change.
 */
export function entryChanges(
  entry: { tier: string; occurredAt: number; description?: string },
  draft: EntryDraft,
): Partial<EntryDraft> | undefined {
  const changes = {
    ...(draft.tier !== entry.tier && { tier: draft.tier }),
    ...(draft.occurredAt !== entry.occurredAt && { occurredAt: draft.occurredAt }),
    ...(draft.description.trim() !== (entry.description ?? "") && {
      description: draft.description,
    }),
  };
  return Object.keys(changes).length > 0 ? changes : undefined;
}
