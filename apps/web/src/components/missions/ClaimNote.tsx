import type { Id } from "@urban-legends/backend/dataModel";
import { claimIssue, ENTRY_DESCRIPTION_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useState } from "react";
import type { PickedImage } from "~/components/entries/EvidencePicker";
import { Field } from "~/components/ui/field";
import { Textarea } from "~/components/ui/input";
import { useFieldRefusal } from "~/lib/invalidFocus";

// The note a MissionClaim is made and edited with, and where its refusals go.

/** What a claim form holds while it is made or edited: the note, the linked Entries, the new images. */
export function useClaimDraft(initial: { note: string; linked: Id<"entries">[] }) {
  const [note, setNote] = useState(initial.note);
  const [linked, setLinked] = useState(initial.linked);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { formRef, error: noteError, refuse } = useFieldRefusal();
  return {
    note,
    setNote,
    linked,
    setLinked,
    images,
    setImages,
    error,
    setError,
    pending,
    setPending,
    formRef,
    noteError,
    refuse,
  };
}

/** Too long a note is the note's own error; too many images, the form's. */
export function claimRefusals(note: string, imageCount: number) {
  const tooLong = note.trim().length > ENTRY_DESCRIPTION_MAX ? claimIssue(note, 0) : null;
  return { note: tooLong, form: tooLong === null ? claimIssue(note, imageCount) : null };
}

export function ClaimNoteField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (note: string) => void;
  error: string | null;
}) {
  return (
    <Field
      label={m["missionClaim.note"]()}
      error={error}
      limit={{ length: value.trim().length, max: ENTRY_DESCRIPTION_MAX }}
    >
      <Textarea value={value} onChange={(event) => onChange(event.target.value)} />
    </Field>
  );
}
