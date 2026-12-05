import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { claimIssue, claimRefusalText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRef, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { formatInstant } from "../competition/format";
import { ActionButton } from "../components/ActionButton";
import { InlineRefusal } from "../components/InlineRefusal";
import { ENTRY_STATUS_LABEL } from "../entries/EntryParts";
import { EvidencePicker } from "../entries/EvidencePicker";
import { EvidenceThumbnail } from "../entries/EvidenceThumbnail";
import { type PickedImage, useUploadImage } from "../entries/uploadImage";
import { CLAIM_EVIDENCE_MAX } from "./MissionParts";

type Linkable = FunctionReturnType<typeof api.missionClaims.linkableEntries>;

const PAGE_SIZE = 20;
const fieldLabel = "font-sans font-medium text-foreground";

/** What a claim's form hands back: Evidence only when a new set was picked. */
export type ClaimSubmission = {
  note: string;
  linkedEntryIds: Id<"entries">[];
  storageIds?: Id<"_storage">[];
};

/**
 * Claim Mission's and Edit claim's one form: the note, the Team's linkable
 * Entries as checkboxes (`missionClaims.linkableEntries`, newest first, a page
 * at a time) and Evidence through the Entries picker, up to
 * `CLAIM_EVIDENCE_MAX`. Editing (`currentEvidenceIds` given) shows the claim's
 * Evidence until **Replace evidence**, after which the picked images become its
 * whole set. Client checks run before any upload; refusals show under the
 * button.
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
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);

  const submit = async () => {
    const issue = claimIssue(note, images.length, { max: CLAIM_EVIDENCE_MAX });
    if (issue !== null) {
      setMessage(issue);
      return;
    }
    setMessage(undefined);
    setPending(true);
    try {
      let storageIds: Id<"_storage">[] | undefined;
      if (replacing) {
        storageIds = [];
        for (const image of images) storageIds.push(await uploadImage(image));
      }
      await onSubmit({ note, linkedEntryIds: linked, ...(storageIds !== undefined && { storageIds }) });
    } catch (error) {
      setMessage(claimRefusalText(error, editing ? "edit" : "create"));
      setPending(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-6">
      <Text accessibilityRole="header" className="font-heading text-2xl font-semibold text-foreground">
        {title}
      </Text>

      <View className="gap-2">
        <Text className={fieldLabel}>{m["missionClaim.note"]()}</Text>
        <TextInput
          accessibilityLabel={m["missionClaim.note"]()}
          value={note}
          onChangeText={setNote}
          multiline
          className="min-h-20 rounded-md border border-input bg-background px-3 py-2 font-sans text-foreground"
        />
      </View>

      <LinkedEntriesPicker competitionId={competitionId} timezone={timezone} value={linked} onChange={setLinked} />

      {replacing ? (
        <View className="gap-2">
          {editing && <Text className="font-sans text-sm text-muted-foreground">{m["missionClaim.replaceHint"]()}</Text>}
          <EvidencePicker images={images} onChange={setImages} max={CLAIM_EVIDENCE_MAX} />
          {editing && (
            <ActionButton
              variant="outline"
              label={m["missionClaim.keepEvidence"]()}
              onPress={() => {
                setImages([]);
                setReplacing(false);
              }}
            />
          )}
        </View>
      ) : (
        <View className="gap-2">
          <Text className={fieldLabel}>{m["missionClaim.currentEvidence"]()}</Text>
          {currentEvidenceIds !== undefined && currentEvidenceIds.length > 0 && (
            <View className="flex-row flex-wrap gap-2">
              {currentEvidenceIds.map((evidenceId, index) => (
                <EvidenceThumbnail key={evidenceId} evidenceId={evidenceId} index={index + 1} />
              ))}
            </View>
          )}
          <ActionButton variant="outline" label={m["entry.replaceEvidence"]()} onPress={() => setReplacing(true)} />
        </View>
      )}

      <View className="gap-2">
        <ActionButton label={submitLabel} pending={pending} onPress={() => void submit()} />
        <InlineRefusal message={message} />
      </View>
    </ScrollView>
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
  const result = useQuery(api.missionClaims.linkableEntries, { competitionId, limit });
  // Show more changes the query's args; the last page stays up meanwhile.
  const last = useRef<Linkable | undefined>(undefined);
  if (result !== undefined) last.current = result;
  const page = result ?? last.current;

  return (
    <View className="gap-2">
      <Text className={fieldLabel}>{m["missionClaim.linkEntries"]()}</Text>
      {page !== undefined && page.rows.length === 0 && (
        <Text className="font-sans text-muted-foreground">{m["missionClaim.noLinkable"]()}</Text>
      )}
      {page?.rows.map((entry) => {
        const checked = value.includes(entry.entryId);
        const when = formatInstant(entry.occurredAt, timezone);
        const status = ENTRY_STATUS_LABEL[entry.status]();
        return (
          <Pressable
            key={entry.entryId}
            accessibilityRole="checkbox"
            accessibilityLabel={`${entry.tierLabel}, ${when}, ${status}`}
            accessibilityState={{ checked }}
            onPress={() => onChange(checked ? value.filter((id) => id !== entry.entryId) : [...value, entry.entryId])}
            className={`flex-row items-center gap-3 rounded-md border bg-card px-4 py-3 ${checked ? "border-primary" : "border-border"}`}
          >
            <View className="flex-1">
              <Text className="font-sans font-medium text-card-foreground">{entry.tierLabel}</Text>
              <Text className="font-sans text-sm text-muted-foreground">
                {when} · {status}
              </Text>
            </View>
            <Text className="font-sans text-primary">{checked ? "✓" : ""}</Text>
          </Pressable>
        );
      })}
      {page?.hasMore === true && (
        <Pressable accessibilityRole="button" onPress={() => setLimit((current) => current + PAGE_SIZE)} className="py-2">
          <Text className="font-sans font-medium text-foreground">{m["missionClaim.showMoreEntries"]()}</Text>
        </Pressable>
      )}
    </View>
  );
}
