import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { entryRefusalText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type ComponentProps, type FormEvent, useEffect, useState } from "react";
import {
  DescriptionField,
  type EntryIssues,
  entryIssues,
  OccurredAtField,
  TierSelect,
} from "~/components/entries/EntryFields";
import { PlayerOnly } from "~/components/entries/EntryParts";
import { EvidencePicker, type PickedImage } from "~/components/entries/EvidencePicker";
import { FormActions, FormSection } from "~/components/FormSection";
import { PageHeader } from "~/components/PageHeader";
import { LoadingView } from "~/components/states";
import { Checkbox, CheckboxGroup } from "~/components/ui/checkbox";
import { Field } from "~/components/ui/field";
import { InlineAlert } from "~/components/ui/inline-alert";
import { userName } from "~/components/UserIdentity";
import { useMutation } from "~/lib/calls";
import { type ScopedCompetition, useCompetitionScope } from "~/lib/competitionScope";
import { wallTime, zonedInstant } from "~/lib/datetime";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { useSession } from "~/lib/session";
import { useUploadImage } from "~/lib/uploadImage";

export const Route = createFileRoute("/c/$competitionId/_signedIn/entries/new")({
  component: () => (
    <PlayerOnly>
      <RecordEntryPage />
    </PlayerOnly>
  ),
});

function RecordEntryPage() {
  const { competition, teamId } = useCompetitionScope();
  const session = useSession();
  const options = useQuery(api.entries.formOptions, { competitionId: competition._id });
  const team = useQuery(
    api.teams.get,
    teamId === undefined ? "skip" : { teamId: teamId as Id<"teams"> },
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <PageHeader title={m["entry.record"]()} />
      {competition.status !== "active" ? (
        <p className="text-muted-foreground">{m["error.competitionNotActive"]()}</p>
      ) : options === undefined || team === undefined || session.state !== "signedIn" ? (
        <LoadingView />
      ) : (
        <RecordEntryForm
          competition={competition}
          options={options}
          team={team}
          viewerId={session.viewer.user._id}
        />
      )}
    </div>
  );
}

type Options = FunctionReturnType<typeof api.entries.formOptions>;
type Team = FunctionReturnType<typeof api.teams.get>;

// The creator's own Evidence. It opens with the form, so it also sends that the form was opened.
function ProofSection({
  teamId,
  images,
  onChange,
}: {
  teamId: Id<"teams">;
  images: PickedImage[];
  onChange: ComponentProps<typeof EvidencePicker>["onChange"];
}) {
  const { telemetry } = useRouter().options.context;
  useEffect(() => telemetry.capture("entry_form_opened", { team_id: teamId }), [telemetry, teamId]);

  return (
    <FormSection title={m["entry.section.proof"]()} reason={m["entry.section.proofReason"]()}>
      <EvidencePicker
        value={images}
        onChange={onChange}
        onAttached={(count) => telemetry.capture("evidence_attached", { count })}
      />
    </FormSection>
  );
}

// Tier, when, description, roster and the creator's own Evidence. The checks the
// client can make run before anything is uploaded; the rest, Caps included, are
// the server's, and its refusal shows under the form.
function RecordEntryForm({
  competition,
  options,
  team,
  viewerId,
}: {
  competition: ScopedCompetition;
  options: Options;
  team: Team;
  viewerId: Id<"users">;
}) {
  const navigate = useNavigate();
  const create = useMutation(api.entries.create);
  const uploadImage = useUploadImage(competition._id);
  const [tier, setTier] = useState(options.tiers[0]?.key ?? "");
  const [when, setWhen] = useState(() => wallTime(Date.now(), competition.timezone));
  const [description, setDescription] = useState("");
  const [others, setOthers] = useState<Id<"users">[]>([]);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [issues, setIssues] = useState<EntryIssues>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [formRef, focusFirstInvalid] = useInvalidFocus();

  // The viewer first, fixed; then the rest of the live Team in roster order.
  const viewer = team.roster.find((member) => member.userId === viewerId);
  const teammates = team.roster.filter((member) => member.userId !== viewerId);
  const { min, max } = options.evidencePerParticipation;

  const memberName = (userId: string) => {
    const member = team.roster.find((row) => row.userId === userId);
    return member === undefined ? undefined : userName(member.user);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const occurredAt = zonedInstant(when, competition.timezone);
    const refused = entryIssues(occurredAt, description);
    // The Evidence count is the form's: EvidencePicker has no field of its own.
    const evidence =
      images.length < min || images.length > max
        ? m["error.invalidEvidenceCount.range"]({ min, max })
        : null;
    setIssues(refused);
    setError(evidence);
    if (Object.keys(refused).length > 0) return focusFirstInvalid();
    if (evidence !== null) return;

    setPending(true);
    try {
      const storageIds = [];
      for (const { file } of images) storageIds.push(await uploadImage(file));
      const entryId = await create({
        competitionId: competition._id,
        tier,
        occurredAt,
        description,
        roster: others,
        storageIds,
      });
      await navigate({
        to: "/c/$competitionId/entries/$entryId",
        params: { competitionId: competition._id, entryId },
      });
    } catch (thrown) {
      setError(entryRefusalText(thrown, { timeZone: competition.timezone, memberName }));
      setPending(false);
    }
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-6"
    >
      <FormSection title={m["entry.section.what"]()} reason={m["entry.section.whatReason"]()}>
        <TierSelect value={tier} onChange={setTier} tiers={options.tiers} />
        <DescriptionField
          value={description}
          onChange={setDescription}
          error={issues.description}
        />
      </FormSection>

      <FormSection title={m["entry.section.when"]()} reason={m["entry.section.whenReason"]()}>
        <OccurredAtField
          value={when}
          onChange={setWhen}
          timeZone={competition.timezone}
          error={issues.when}
        />
      </FormSection>

      <FormSection title={m["entry.section.who"]()} reason={m["entry.section.whoReason"]()}>
        <Field label={m["entry.whoTookPart"]()} group>
          {viewer !== undefined && (
            <Checkbox checked disabledReason={m["entry.youTakePart"]()}>
              {m["entry.you"]({ name: userName(viewer.user) })}
            </Checkbox>
          )}
          <CheckboxGroup value={others} onValueChange={(next) => setOthers(next as Id<"users">[])}>
            {teammates.map((member) => (
              <Checkbox key={member.userId} value={member.userId}>
                {userName(member.user)}
              </Checkbox>
            ))}
          </CheckboxGroup>
        </Field>
      </FormSection>

      <ProofSection teamId={team.teamId} images={images} onChange={setImages} />

      <FormActions
        submit={m["entry.record"]()}
        pending={pending}
        cancel={{ to: "/c/$competitionId/entries", params: { competitionId: competition._id } }}
        alert={error !== null && <InlineAlert focus>{error}</InlineAlert>}
      />
    </form>
  );
}
