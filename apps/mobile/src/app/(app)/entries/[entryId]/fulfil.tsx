import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { formatInstant } from "../../../../competition/format";
import { EmptyState } from "../../../../components/EmptyState";
import { Loading } from "../../../../components/Loading";
import { EvidencePicker, evidenceCountError } from "../../../../entries/EvidencePicker";
import { uploadAll } from "../../../../entries/uploadAll";
import { type PickedImage, useUploadImage } from "../../../../entries/uploadImage";
import { entryRefusalText } from "@urban-legends/domain";
import { FormActions, FormScreen, FormSection, focusFirstInvalid } from "../../../../forms/Form";
import { useMutation } from "../../../../lib/calls";
import { useSession } from "../../../../session/session";

type Entry = FunctionReturnType<typeof api.entries.get>;
type Options = FunctionReturnType<typeof api.entries.formOptions>;

// The viewer's own Participation in an Entry, keyed by the Entry: a first
// Fulfilment, or a fresh set of images replacing the ones already given. The
// Entry is read through entries.get, so one the viewer cannot see is notFound
// to the (app) ErrorBoundary, and one they can no longer fulfil says so.
export default function FulfilParticipation() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();
  const entry = useQuery(api.entries.get, { entryId: entryId as Id<"entries"> });

  if (entry === undefined) return <Loading />;
  return <EntryToFulfil entry={entry} />;
}

function EntryToFulfil({ entry }: { entry: Entry }) {
  const options = useQuery(api.entries.formOptions, { competitionId: entry.competitionId });
  const session = useSession();

  if (options === undefined || session.state !== "signedIn") return <Loading />;
  return <OwnParticipation entry={entry} options={options} viewerId={session.viewer.user._id} />;
}

function OwnParticipation({
  entry,
  options,
  viewerId,
}: {
  entry: Entry;
  options: Options;
  viewerId: Id<"users">;
}) {
  const own = entry.participations.find((p) => p.userId === viewerId);
  if (!entry.canFulfil || own === undefined) {
    return (
      <EmptyState title={m["shell.fulfilParticipation"]()} body={m["entry.nothingToFulfil"]()} />
    );
  }
  return <FulfilForm entry={entry} options={options} replacing={own.fulfilled} />;
}

function FulfilForm({
  entry,
  options,
  replacing,
}: {
  entry: Entry;
  options: Options;
  replacing: boolean;
}) {
  const router = useRouter();
  const fulfil = useMutation(api.entries.fulfil);
  const uploadImage = useUploadImage(entry.competitionId);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [countError, setCountError] = useState<string | undefined>(undefined);
  const [refusal, setRefusal] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const evidenceRef = useRef<View>(null);
  const { min, max } = options.evidencePerParticipation;
  const title = replacing ? m["entry.replaceTitle"]() : m["entry.fulfilTitle"]();

  const submit = async () => {
    const error = evidenceCountError(images.length, { min, max });
    setCountError(error);
    setRefusal(undefined);
    if (focusFirstInvalid([[error, evidenceRef]])) return;
    setPending(true);
    try {
      await fulfil({ entryId: entry.entryId, storageIds: await uploadAll(images, uploadImage) });
      // Back to the Entry when it is underneath; from Home's Needs you, onto it.
      router.dismissTo({ pathname: "/entries/[entryId]", params: { entryId: entry.entryId } });
    } catch (error) {
      // Fulfil names no member: a Cap is never checked here.
      setRefusal(
        entryRefusalText(error, { timeZone: entry.timezone, memberName: () => undefined }),
      );
      setPending(false);
    }
  };

  return (
    <FormScreen>
      <View className="gap-1">
        <Text role="heading" className="font-sans text-heading font-semibold text-foreground">
          {title}
        </Text>
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {entry.tierLabel} · {formatInstant(entry.occurredAt, entry.timezone)}
        </Text>
      </View>
      <FormSection title={m["form.proof"]()} reason={m["entry.proofReason"]()}>
        <EvidencePicker
          ref={evidenceRef}
          images={images}
          onChange={setImages}
          max={max}
          error={countError}
        />
      </FormSection>
      <FormActions
        submitLabel={m["entry.submitEvidence"]()}
        onSubmit={() => void submit()}
        pending={pending}
        refusal={refusal}
      />
    </FormScreen>
  );
}
