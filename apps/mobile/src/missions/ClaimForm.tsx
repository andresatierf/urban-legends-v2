import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { claimIssue, claimRefusalText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { formatInstant } from "../competition/format";
import { ActionButton } from "../components/ActionButton";
import { useHeldPage } from "../components/heldPage";
import { InlineRefusal } from "../components/InlineRefusal";
import { ENTRY_STATUS_LABEL } from "../entries/EntryParts";
import { EvidencePicker } from "../entries/EvidencePicker";
import { EvidenceStrip } from "../entries/EvidenceThumbnail";
import { uploadAll } from "../entries/uploadAll";
import { type PickedImage, useUploadImage } from "../entries/uploadImage";
import { CLAIM_EVIDENCE_MAX } from "./MissionParts";

type Linkable = FunctionReturnType<typeof api.missionClaims.linkableEntries>;

const PAGE_SIZE = 20;
const fieldLabel = "font-sans font-semibold text-foreground";

/** What a claim's form hands back: Evidence only when a new set was picked. */
type ClaimSubmission = {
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

  // The new Evidence set, uploaded, when the viewer is replacing it; nothing otherwise.
  const evidence = async (): Promise<Pick<ClaimSubmission, "storageIds">> => {
    return replacing ? { storageIds: await uploadAll(images, uploadImage) } : {};
  };

  const submit = async () => {
    const issue = claimIssue(note, images.length, { max: CLAIM_EVIDENCE_MAX });
    if (issue !== null) {
      setMessage(issue);
      return;
    }
    setMessage(undefined);
    setPending(true);
    try {
      await onSubmit({ note, linkedEntryIds: linked, ...(await evidence()) });
    } catch (error) {
      setMessage(claimRefusalText(error, editing ? "edit" : "create"));
      setPending(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-6">
      <Text
        accessibilityRole="header"
        className="font-sans text-heading font-semibold text-foreground"
      >
        {title}
      </Text>

      <View className="gap-2">
        <Text className={fieldLabel}>{m["missionClaim.note"]()}</Text>
        <TextInput
          accessibilityLabel={m["missionClaim.note"]()}
          value={note}
          onChangeText={setNote}
          multiline
          className="min-h-20 rounded-lg border border-input bg-background px-3 py-2 font-sans font-regular text-foreground"
        />
      </View>

      <LinkedEntriesPicker
        competitionId={competitionId}
        timezone={timezone}
        value={linked}
        onChange={setLinked}
      />

      {replacing ? (
        <NewEvidence
          images={images}
          onChange={setImages}
          onKeep={
            editing
              ? () => {
                  setImages([]);
                  setReplacing(false);
                }
              : undefined
          }
        />
      ) : (
        <View className="gap-2">
          <Text className={fieldLabel}>{m["missionClaim.currentEvidence"]()}</Text>
          <EvidenceStrip evidenceIds={currentEvidenceIds} />
          <ActionButton
            variant="outline"
            label={m["entry.replaceEvidence"]()}
            onPress={() => setReplacing(true)}
          />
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
 * The picker for a new Evidence set. Editing a claim offers `onKeep`, to go back
 * to the Evidence it has.
 */
function NewEvidence({
  images,
  onChange,
  onKeep,
}: {
  images: PickedImage[];
  onChange: (images: PickedImage[]) => void;
  onKeep: (() => void) | undefined;
}) {
  return (
    <View className="gap-2">
      {onKeep !== undefined && (
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["missionClaim.replaceHint"]()}
        </Text>
      )}
      <EvidencePicker images={images} onChange={onChange} max={CLAIM_EVIDENCE_MAX} />
      {onKeep !== undefined && (
        <ActionButton variant="outline" label={m["missionClaim.keepEvidence"]()} onPress={onKeep} />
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

  return (
    <View className="gap-2">
      <Text className={fieldLabel}>{m["missionClaim.linkEntries"]()}</Text>
      <LinkableRows page={page} timezone={timezone} value={value} onChange={onChange} />
      {page?.hasMore === true && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setLimit((current) => current + PAGE_SIZE)}
          className="py-2"
        >
          <Text className="font-sans font-semibold text-foreground">
            {m["missionClaim.showMoreEntries"]()}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

function LinkableRows({
  page,
  timezone,
  value,
  onChange,
}: {
  page: Linkable | undefined;
  timezone: string;
  value: Id<"entries">[];
  onChange: (entryIds: Id<"entries">[]) => void;
}) {
  if (page === undefined) return null;
  if (page.rows.length === 0) {
    return (
      <Text className="font-sans font-regular text-muted-foreground">
        {m["missionClaim.noLinkable"]()}
      </Text>
    );
  }
  return page.rows.map((entry) => {
    const checked = value.includes(entry.entryId);
    const toggle = () =>
      onChange(checked ? value.filter((id) => id !== entry.entryId) : [...value, entry.entryId]);
    return (
      <LinkableEntry
        key={entry.entryId}
        entry={entry}
        timezone={timezone}
        checked={checked}
        onToggle={toggle}
      />
    );
  });
}

function LinkableEntry({
  entry,
  timezone,
  checked,
  onToggle,
}: {
  entry: Linkable["rows"][number];
  timezone: string;
  checked: boolean;
  onToggle: () => void;
}) {
  const when = formatInstant(entry.occurredAt, timezone);
  const status = ENTRY_STATUS_LABEL[entry.status]();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={`${entry.tierLabel}, ${when}, ${status}`}
      accessibilityState={{ checked }}
      onPress={onToggle}
      className={`flex-row items-center gap-3 rounded-lg border bg-card px-4 py-3 ${checked ? "border-primary" : "border-border"}`}
    >
      <View className="flex-1">
        <Text className="font-sans font-semibold text-card-foreground">{entry.tierLabel}</Text>
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {when} · {status}
        </Text>
      </View>
      <Text className="font-sans font-regular text-primary">{checked ? "✓" : ""}</Text>
    </Pressable>
  );
}
