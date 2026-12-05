import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { refusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useId, useState } from "react";
import { Field, input } from "~/components/CompetitionDetailsFields";
import { EvidencePicker, type PickedImage } from "~/components/entries/EvidencePicker";
import { LinkedEntriesPicker } from "~/components/missions/LinkedEntriesPicker";
import { claimIssue, claimRefusalText, CLAIM_EVIDENCE_MAX } from "~/components/missions/PlayerMissionParts";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { Button } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";
import { useUploadImage } from "~/lib/uploadImage";

// Claim Mission, for a Player while their Team may claim it. Whether they may
// is `missions.get`'s `canClaim`: anyone else gets the reason instead of the form.
export const Route = createFileRoute("/c/$competitionId/_signedIn/missions/$missionId/claims/new")({
  component: ClaimMissionPage,
  errorComponent: (props) => (refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />),
});

type Mission = FunctionReturnType<typeof api.missions.get>;

function ClaimMissionPage() {
  const { missionId } = Route.useParams();
  const { competition } = useCompetitionScope();
  const mission = useQuery(api.missions.get, { missionId: missionId as Id<"missions"> });

  if (mission === undefined) return <LoadingView />;
  if (mission.competitionId !== competition._id) return <NotFound />;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["claim.new"]()}</h1>
        <Link
          to="/c/$competitionId/missions/$missionId"
          params={{ competitionId: mission.competitionId, missionId: mission.missionId }}
          className="text-primary underline-offset-4 hover:underline"
        >
          {mission.title}
        </Link>
      </header>
      {mission.canClaim ? (
        <ClaimForm mission={mission} />
      ) : (
        mission.claimBlockedBy !== undefined && (
          <p className="text-muted-foreground">{m[`missions.blocked.${mission.claimBlockedBy}`]()}</p>
        )
      )}
    </div>
  );
}

// The note, the linked Entries and the Evidence. The client checks the note's
// length and the image count before anything is uploaded; the server's
// refusals show under the form, and success opens the new claim.
function ClaimForm({ mission }: { mission: Mission }) {
  const id = useId();
  const navigate = useNavigate();
  const create = useMutation(api.missionClaims.create);
  const uploadImage = useUploadImage(mission.competitionId);
  const [note, setNote] = useState("");
  const [linked, setLinked] = useState<Id<"entries">[]>([]);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const issue = claimIssue(note, images.length);
    setError(issue);
    if (issue !== null) return;

    setPending(true);
    try {
      const storageIds = [];
      for (const { file } of images) storageIds.push(await uploadImage(file));
      const claimId = await create({ missionId: mission.missionId, note, linkedEntryIds: linked, storageIds });
      await navigate({
        to: "/c/$competitionId/missions/$missionId/claims/$claimId",
        params: { competitionId: mission.competitionId, missionId: mission.missionId, claimId },
      });
    } catch (thrown) {
      setError(claimRefusalText(thrown, "create"));
      setPending(false);
    }
  };

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-6">
      <Field id={`${id}-note`} label={m["claim.note"]()}>
        <textarea
          id={`${id}-note`}
          value={note}
          rows={3}
          onChange={(event) => setNote(event.target.value)}
          className={`${input} py-2`}
        />
      </Field>
      <LinkedEntriesPicker
        competitionId={mission.competitionId}
        timeZone={mission.timezone}
        value={linked}
        onChange={setLinked}
      />
      <div className="flex flex-col gap-1">
        <EvidencePicker value={images} onChange={setImages} />
        <p className="text-xs text-muted-foreground">{m["claim.tooManyImages"]({ max: CLAIM_EVIDENCE_MAX })}</p>
      </div>

      {error !== null && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {m["claim.new"]()}
        </Button>
      </div>
    </form>
  );
}
