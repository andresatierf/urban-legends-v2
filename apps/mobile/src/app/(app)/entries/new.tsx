import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { entryRefusalText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import type { TextInput, View } from "react-native";
import {
  type CompetitionRow,
  useCompetition,
} from "../../../competition/SelectedCompetitionProvider";
import { teamIdIn } from "../../../competition/standing";
import { announce } from "../../../a11y/announce";
import { EmptyState } from "../../../components/EmptyState";
import { Loading } from "../../../components/Loading";
import {
  descriptionError,
  type EntryDraft,
  EntryFields,
  RosterPicker,
} from "../../../entries/EntryFields";
import { EvidencePicker, evidenceCountError } from "../../../entries/EvidencePicker";
import { FormActions, FormScreen, FormSection, focusFirstInvalid } from "../../../forms/Form";
import { uploadAll } from "../../../entries/uploadAll";
import { type PickedImage, useUploadImage } from "../../../entries/uploadImage";
import { useMutation } from "../../../lib/calls";
import { useSession } from "../../../session/session";
import { useTelemetry } from "../../../telemetry/TelemetryProvider";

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

// Every check the client can make runs before anything is uploaded, and puts
// its error on the Field it is about, focusing the first; the rest, Caps
// included, are the server's, and its refusal shows above the actions. On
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
  const telemetry = useTelemetry();
  const create = useMutation(api.entries.create);
  const uploadImage = useUploadImage(competition._id);
  const [draft, setDraft] = useState<EntryDraft>(() => ({
    tier: options.tiers[0]?.key ?? "",
    occurredAt: Date.now(),
    description: "",
  }));
  const [roster, setRoster] = useState<string[]>([]);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [errors, setErrors] = useState<{ description?: string; evidence?: string }>({});
  const [refusal, setRefusal] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const descriptionRef = useRef<TextInput>(null);
  const evidenceRef = useRef<View>(null);
  const { min, max } = options.evidencePerParticipation;
  const { teamId } = team;
  useEffect(() => telemetry.capture("entry_form_opened", { team_id: teamId }), [telemetry, teamId]);

  // A per-person Cap's sentence names the member from the Team's roster.
  const memberName = (userId: string) => {
    const user = team.roster.find((member) => member.userId === userId)?.user;
    return user === undefined || "deleted" in user ? user : user.displayName;
  };

  const submit = async () => {
    const found = {
      description: descriptionError(draft.description),
      evidence: evidenceCountError(images.length, { min, max }),
    };
    setErrors(found);
    setRefusal(undefined);
    const invalid = focusFirstInvalid([
      [found.description, descriptionRef],
      [found.evidence, evidenceRef],
    ]);
    if (invalid) return;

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
      setRefusal(entryRefusalText(error, { timeZone: competition.timezone, memberName }));
      setPending(false);
    }
  };

  return (
    <FormScreen>
      <EntryFields
        tiers={options.tiers}
        timeZone={competition.timezone}
        value={draft}
        onChange={setDraft}
        descriptionError={errors.description}
        descriptionRef={descriptionRef}
      />
      <FormSection title={m["form.who"]()} reason={m["entry.whoReason"]()}>
        <RosterPicker team={team.roster} viewerId={viewerId} value={roster} onChange={setRoster} />
      </FormSection>
      <FormSection title={m["form.proof"]()} reason={m["entry.proofReason"]()}>
        <EvidencePicker
          ref={evidenceRef}
          images={images}
          onChange={setImages}
          onAttached={(count) => telemetry.capture("evidence_attached", { count })}
          max={max}
          error={errors.evidence}
        />
      </FormSection>
      <FormActions
        submitLabel={m["entry.record"]()}
        onSubmit={() => void submit()}
        pending={pending}
        refusal={refusal}
      />
    </FormScreen>
  );
}
