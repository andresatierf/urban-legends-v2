import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { ENTRY_DESCRIPTION_MAX, entryRefusalText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useId, useState } from "react";
import { TextareaField } from "~/components/CompetitionDetailsFields";
import { OccurredAtField, TierSelect } from "~/components/entries/EntryFields";
import { PlayerOnly } from "~/components/entries/EntryParts";
import { EvidencePicker, type PickedImage } from "~/components/entries/EvidencePicker";
import { LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { userName } from "~/components/UserIdentity";
import { type ScopedCompetition, useCompetitionScope } from "~/lib/competitionScope";
import { wallTime, zonedInstant } from "~/lib/datetime";
import { useSession } from "~/lib/session";
import { useUploadImage } from "~/lib/uploadImage";

export const Route = createFileRoute("/c/$competitionId/_signedIn/entries/new")({
  component: () => (
    <PlayerOnly>
      <RecordEntryPage />
    </PlayerOnly>
  ),
});

const heading = "text-heading font-semibold tracking-tight";

function RecordEntryPage() {
  const { competition, teamId } = useCompetitionScope();
  const session = useSession();
  const options = useQuery(api.entries.formOptions, { competitionId: competition._id });
  const team = useQuery(
    api.teams.get,
    teamId === undefined ? "skip" : { teamId: teamId as Id<"teams"> },
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className={heading}>{m["entry.record"]()}</h1>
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
  const id = useId();
  const navigate = useNavigate();
  const create = useMutation(api.entries.create);
  const uploadImage = useUploadImage(competition._id);
  const [tier, setTier] = useState(options.tiers[0]?.key ?? "");
  const [when, setWhen] = useState(() => wallTime(Date.now(), competition.timezone));
  const [description, setDescription] = useState("");
  const [others, setOthers] = useState<Id<"users">[]>([]);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // The viewer first, fixed; then the rest of the live Team in roster order.
  const viewer = team.roster.find((member) => member.userId === viewerId);
  const teammates = team.roster.filter((member) => member.userId !== viewerId);
  const { min, max } = options.evidencePerParticipation;

  const memberName = (userId: string) => {
    const member = team.roster.find((row) => row.userId === userId);
    return member === undefined ? undefined : userName(member.user);
  };

  const clientError = (occurredAt: number): string | null => {
    if (Number.isNaN(occurredAt)) return m["error.occurredOutsideWindow"]();
    if (description.trim().length > ENTRY_DESCRIPTION_MAX) {
      return m["entry.descriptionTooLong"]({ max: ENTRY_DESCRIPTION_MAX });
    }
    if (images.length < min || images.length > max)
      return m["error.invalidEvidenceCount.range"]({ min, max });
    return null;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const occurredAt = zonedInstant(when, competition.timezone);
    const refused = clientError(occurredAt);
    setError(refused);
    if (refused !== null) return;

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
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-6">
      <TierSelect id={`${id}-tier`} value={tier} onChange={setTier} tiers={options.tiers} />

      <OccurredAtField
        id={`${id}-when`}
        value={when}
        onChange={setWhen}
        timeZone={competition.timezone}
      />

      <TextareaField
        id={`${id}-description`}
        label={m["entry.description"]()}
        value={description}
        onChange={setDescription}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-body font-semibold">{m["entry.whoTookPart"]()}</legend>
        {viewer !== undefined && (
          <label className="inline-flex items-center gap-2 text-body">
            <input type="checkbox" checked disabled />
            {m["entry.you"]({ name: userName(viewer.user) })}
          </label>
        )}
        {teammates.map((member) => (
          <label key={member.userId} className="inline-flex items-center gap-2 text-body">
            <input
              type="checkbox"
              checked={others.includes(member.userId)}
              onChange={(event) =>
                setOthers((current) =>
                  event.target.checked
                    ? [...current, member.userId]
                    : current.filter((id) => id !== member.userId),
                )
              }
            />
            {userName(member.user)}
          </label>
        ))}
      </fieldset>

      <EvidencePicker value={images} onChange={setImages} />

      {error !== null && (
        <p role="alert" className="text-body text-destructive">
          {error}
        </p>
      )}
      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {m["entry.record"]()}
        </Button>
      </div>
    </form>
  );
}
