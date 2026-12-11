import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { claimIssue, claimRefusalText, ENTRY_DESCRIPTION_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type RefObject, useRef, useState } from "react";
import { Text, type TextInput, View } from "react-native";
import { formatInstant } from "../competition/format";
import { Button } from "../components/Button";
import { Checkbox } from "../components/Choice";
import { Field } from "../components/Field";
import { useHeldPage } from "../components/heldPage";
import { ShowMore, useShownRows } from "../components/ShowMore";
import { ENTRY_STATUS_LABEL } from "../entries/EntryParts";
import { EvidencePicker } from "../entries/EvidencePicker";
import { EvidenceStrip } from "../entries/EvidenceThumbnail";
import { uploadAll } from "../entries/uploadAll";
import { type PickedImage, useUploadImage } from "../entries/uploadImage";
import { FormActions, FormScreen, FormSection, focusFirstInvalid } from "../forms/Form";
import { CLAIM_EVIDENCE_MAX } from "./MissionParts";

type Linkable = FunctionReturnType<typeof api.missionClaims.linkableEntries>;

const PAGE_SIZE = 20;

/** What a claim's form hands back: Evidence only when a new set was picked. */
type ClaimSubmission = {
  note: string;
  linkedEntryIds: Id<"entries">[];
  storageIds?: Id<"_storage">[];
};

type ClaimErrors = { note?: string; evidence?: string };

// The client's checks (the domain's `claimIssue`), each on the Field it is about.
function claimErrors(note: string, imageCount: number): ClaimErrors {
  const max = CLAIM_EVIDENCE_MAX;
  return {
    note: claimIssue(note, 0, { max }) ?? undefined,
    evidence: claimIssue("", imageCount, { max }) ?? undefined,
  };
}

/**
 * Claim Mission's and Edit claim's one form, in sections: **What** (the note),
 * **Entries** (the Team's linkable Entries as checkboxes,
 * `missionClaims.linkableEntries`, newest first, a page at a time) and
 * **Proof** (Evidence through the Entries picker, up to `CLAIM_EVIDENCE_MAX`).
 * Editing (`currentEvidenceIds` given) shows the claim's Evidence until
 * **Replace evidence**, after which the picked images become its whole set.
 * Client checks run before any upload and put their error on their Field,
 * focusing the first; the server's refusal shows above the actions.
 */
export function ClaimForm({
  title,
  competitionId,
  timezone,
  initial,
  currentEvidenceIds,
  submitLabel,
  onSubmit,
}: {
  title: string;
  competitionId: Id<"competitions">;
  timezone: string;
  initial: { note: string; linkedEntryIds: Id<"entries">[] };
  currentEvidenceIds?: Id<"evidence">[];
  submitLabel: string;
  onSubmit: (submission: ClaimSubmission) => Promise<void>;
}) {
  const editing = currentEvidenceIds !== undefined;
  const uploadImage = useUploadImage(competitionId);
  const [note, setNote] = useState(initial.note);
  const [linked, setLinked] = useState(initial.linkedEntryIds);
  const [replacing, setReplacing] = useState(!editing);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [errors, setErrors] = useState<ClaimErrors>({});
  const [refusal, setRefusal] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const noteRef = useRef<TextInput>(null);
  const evidenceRef = useRef<View>(null);

  // The new Evidence set, uploaded, when the viewer is replacing it; nothing otherwise.
  const evidence = async (): Promise<Pick<ClaimSubmission, "storageIds">> => {
    return replacing ? { storageIds: await uploadAll(images, uploadImage) } : {};
  };

  const submit = async () => {
    const found = claimErrors(note, images.length);
    setErrors(found);
    setRefusal(undefined);
    const invalid = focusFirstInvalid([
      [found.note, noteRef],
      [found.evidence, evidenceRef],
    ]);
    if (invalid) return;
    setPending(true);
    try {
      await onSubmit({ note, linkedEntryIds: linked, ...(await evidence()) });
    } catch (error) {
      setRefusal(claimRefusalText(error, editing ? "edit" : "create"));
      setPending(false);
    }
  };

  return (
    <FormScreen>
      <Text role="heading" className="font-sans text-heading font-semibold text-foreground">
        {title}
      </Text>

      <FormSection title={m["form.what"]()} reason={m["missionClaim.whatReason"]()}>
        <Field
          ref={noteRef}
          label={m["missionClaim.note"]()}
          limit={ENTRY_DESCRIPTION_MAX}
          error={errors.note}
          value={note}
          onChangeText={setNote}
          multiline
        />
      </FormSection>

      <FormSection title={m["entry.title"]()} reason={m["missionClaim.entriesReason"]()}>
        <LinkedEntriesPicker
          competitionId={competitionId}
          timezone={timezone}
          value={linked}
          onChange={setLinked}
        />
      </FormSection>

      <FormSection title={m["form.proof"]()} reason={m["missionClaim.proofReason"]()}>
        <ClaimProof
          currentEvidenceIds={currentEvidenceIds}
          replacing={replacing}
          onReplacing={(next) => {
            setImages([]);
            setReplacing(next);
          }}
          images={images}
          onImages={setImages}
          evidenceRef={evidenceRef}
          error={errors.evidence}
        />
      </FormSection>

      <FormActions
        submitLabel={submitLabel}
        onSubmit={() => void submit()}
        pending={pending}
        refusal={refusal}
      />
    </FormScreen>
  );
}

/**
 * The Proof section's body: the claim's current Evidence with Replace evidence
 * when editing, otherwise (or once replacing) the picker for a new set.
 */
function ClaimProof({
  currentEvidenceIds,
  replacing,
  onReplacing,
  images,
  onImages,
  evidenceRef,
  error,
}: {
  currentEvidenceIds: Id<"evidence">[] | undefined;
  replacing: boolean;
  onReplacing: (replacing: boolean) => void;
  images: PickedImage[];
  onImages: (images: PickedImage[]) => void;
  evidenceRef: RefObject<View | null>;
  error: string | undefined;
}) {
  if (replacing) {
    return (
      <NewEvidence
        images={images}
        onChange={onImages}
        evidenceRef={evidenceRef}
        error={error}
        onKeep={currentEvidenceIds === undefined ? undefined : () => onReplacing(false)}
      />
    );
  }
  return (
    <View className="gap-2">
      <Text className="font-sans text-body font-semibold text-foreground">
        {m["missionClaim.currentEvidence"]()}
      </Text>
      <EvidenceStrip evidenceIds={currentEvidenceIds} />
      <Button
        variant="secondary"
        label={m["entry.replaceEvidence"]()}
        onPress={() => onReplacing(true)}
      />
    </View>
  );
}

/**
 * The picker for a new Evidence set. Editing a claim offers `onKeep`, to go back
 * to the Evidence it has.
 */
function NewEvidence({
  images,
  onChange,
  evidenceRef,
  error,
  onKeep,
}: {
  images: PickedImage[];
  onChange: (images: PickedImage[]) => void;
  evidenceRef: RefObject<View | null>;
  error: string | undefined;
  onKeep: (() => void) | undefined;
}) {
  return (
    <View className="gap-2">
      {onKeep !== undefined && (
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["missionClaim.replaceHint"]()}
        </Text>
      )}
      <EvidencePicker
        ref={evidenceRef}
        images={images}
        onChange={onChange}
        max={CLAIM_EVIDENCE_MAX}
        error={error}
      />
      {onKeep !== undefined && (
        <Button variant="secondary" label={m["missionClaim.keepEvidence"]()} onPress={onKeep} />
      )}
    </View>
  );
}

/**
 * The Team's linkable Entries as checkboxes, a page at a time. A linked Entry
 * beyond the loaded pages stays linked.
 */
function LinkedEntriesPicker({
  competitionId,
  timezone,
  value,
  onChange,
}: {
  competitionId: Id<"competitions">;
  timezone: string;
  value: Id<"entries">[];
  onChange: (entryIds: Id<"entries">[]) => void;
}) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const page = useHeldPage(useQuery(api.missionClaims.linkableEntries, { competitionId, limit }));
  const rows = useShownRows(page, (p) => p.rows);

  return (
    <View className="gap-1">
      <Text className="font-sans text-body font-semibold text-foreground">
        {m["missionClaim.linkEntries"]()}
      </Text>
      <LinkableRows
        page={page}
        timezone={timezone}
        value={value}
        onChange={onChange}
        rowRef={rows.rowRef}
      />
      <ShowMore
        rows={rows}
        hasMore={page?.hasMore}
        label={m["missionClaim.showMoreEntries"]()}
        onPress={() => setLimit((current) => current + PAGE_SIZE)}
      />
    </View>
  );
}

function LinkableRows({
  page,
  timezone,
  value,
  onChange,
  rowRef,
}: {
  page: Linkable | undefined;
  timezone: string;
  value: Id<"entries">[];
  onChange: (entryIds: Id<"entries">[]) => void;
  rowRef: (index: number) => RefObject<View | null> | undefined;
}) {
  if (page === undefined) return null;
  if (page.rows.length === 0) {
    return (
      <Text className="font-sans text-body font-regular text-muted-foreground">
        {m["missionClaim.noLinkable"]()}
      </Text>
    );
  }
  return page.rows.map((entry, index) => {
    const checked = value.includes(entry.entryId);
    const when = formatInstant(entry.occurredAt, timezone);
    const status = ENTRY_STATUS_LABEL[entry.status]();
    return (
      <Checkbox
        key={entry.entryId}
        ref={rowRef(index)}
        label={entry.tierLabel}
        meta={`${when} · ${status}`}
        checked={checked}
        onPress={() =>
          onChange(checked ? value.filter((id) => id !== entry.entryId) : [...value, entry.entryId])
        }
      />
    );
  });
}
