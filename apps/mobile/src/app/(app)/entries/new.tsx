import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { ENTRY_DESCRIPTION_MAX, entryRefusalText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import {
  type CompetitionRow,
  useCompetition,
} from "../../../competition/SelectedCompetitionProvider";
import { teamIdIn } from "../../../competition/standing";
import { announce } from "../../../a11y/announce";
import { Button } from "../../../components/Button";
import { EmptyState } from "../../../components/EmptyState";
import { InlineAlert } from "../../../components/InlineAlert";
import { Loading } from "../../../components/Loading";
import {
  type EntryDraft,
  EntryFields,
  entryDescriptionValid,
  RosterPicker,
} from "../../../entries/EntryFields";
import { EvidencePicker } from "../../../entries/EvidencePicker";
import { uploadAll } from "../../../entries/uploadAll";
import { type PickedImage, useUploadImage } from "../../../entries/uploadImage";
import { useSession } from "../../../session/session";

type Options = FunctionReturnType<typeof api.entries.formOptions>;
type Team = FunctionReturnType<typeof api.teams.get>;

// Records an Entry on the viewer's live Team, in the selected Competition. Only
// a Player gets here (the Entries tab links it while the Competition is active);
// anyone without a Team is sent Home, as the tab does.
export default function RecordEntry() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const teamId = teamIdIn(viewer);

  if (competition.status !== "active") {
    return <EmptyState title={m["entry.record"]()} body={m["error.competitionNotActive"]()} />;
  }
  if (viewer === undefined) return <Loading />;
  if (teamId === undefined) return <Redirect href="/" />;
  return <TeamRecordEntry competition={competition} teamId={teamId} />;
}

function TeamRecordEntry({
  competition,
  teamId,
}: {
  competition: CompetitionRow;
  teamId: Id<"teams">;
}) {
  const session = useSession();
  const team = useQuery(api.teams.get, { teamId });
  const options = useQuery(api.entries.formOptions, { competitionId: competition._id });

  if (team === undefined || options === undefined || session.state !== "signedIn")
    return <Loading />;
  return (
    <RecordEntryForm
      competition={competition}
      team={team}
      options={options}
      viewerId={session.viewer.user._id}
    />
  );
}

// Every check the client can make runs before anything is uploaded; the rest,
// Caps included, are the server's, and its refusal shows under the button. On
// success the form replaces itself with the new Entry.
function RecordEntryForm({
  competition,
  team,
  options,
  viewerId,
}: {
  competition: CompetitionRow;
  team: Team;
  options: Options;
  viewerId: Id<"users">;
}) {
  const router = useRouter();
  const create = useMutation(api.entries.create);
  const uploadImage = useUploadImage(competition._id);
  const [draft, setDraft] = useState<EntryDraft>(() => ({
    tier: options.tiers[0]?.key ?? "",
    occurredAt: Date.now(),
    description: "",
  }));
  const [roster, setRoster] = useState<string[]>([]);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const { min, max } = options.evidencePerParticipation;

  // A per-person Cap's sentence names the member from the Team's roster.
  const memberName = (userId: string) => {
    const user = team.roster.find((member) => member.userId === userId)?.user;
    return user === undefined || "deleted" in user ? user : user.displayName;
  };

  const clientRefusal = () => {
    if (!entryDescriptionValid(draft.description)) {
      return m["entry.descriptionTooLong"]({ max: ENTRY_DESCRIPTION_MAX });
    }
    if (images.length < min || images.length > max)
      return m["error.invalidEvidenceCount.range"]({ min, max });
    return undefined;
  };

  const submit = async () => {
    const refused = clientRefusal();
    setMessage(refused);
    if (refused !== undefined) return;

    setPending(true);
    try {
      const storageIds = await uploadAll(images, uploadImage);
      const entryId = await create({
        competitionId: competition._id,
        tier: draft.tier,
        occurredAt: draft.occurredAt,
        description: draft.description,
        roster: roster as Id<"users">[],
        storageIds,
      });
      announce(m["entry.recorded"]());
      router.replace({ pathname: "/entries/[entryId]", params: { entryId } });
    } catch (error) {
      setMessage(entryRefusalText(error, { timeZone: competition.timezone, memberName }));
      setPending(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-6 p-6"
      keyboardShouldPersistTaps="handled"
    >
      <EntryFields
        tiers={options.tiers}
        timeZone={competition.timezone}
        value={draft}
        onChange={setDraft}
      />
      <RosterPicker team={team.roster} viewerId={viewerId} value={roster} onChange={setRoster} />
      <EvidencePicker images={images} onChange={setImages} max={max} />
      <View className="gap-2">
        <Button label={m["entry.record"]()} pending={pending} onPress={() => void submit()} />
        <InlineAlert message={message} />
      </View>
    </ScrollView>
  );
}
