import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import {
  CLAIM_EVIDENCE_MAX,
  claimBlockedText,
  claimRefusalText,
  refusalCode,
} from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import type { FormEvent } from "react";
import { EvidencePicker } from "~/components/entries/EvidencePicker";
import { ClaimNoteField, claimRefusals, useClaimDraft } from "~/components/missions/ClaimNote";
import { LinkedEntriesPicker } from "~/components/missions/LinkedEntriesPicker";
import { FormActions, FormSection } from "~/components/FormSection";
import { PageHeader } from "~/components/PageHeader";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { InlineAlert } from "~/components/ui/inline-alert";
import { useScopedMission } from "~/lib/scopedMission";
import { useUploadImage } from "~/lib/uploadImage";
import { TextLink } from "~/components/ui/text-link";

// Claim Mission, for a Player while their Team may claim it. Whether they may
// is `missions.get`'s `canClaim`: anyone else gets the reason instead of the form.
export const Route = createFileRoute("/c/$competitionId/_signedIn/missions/$missionId/claims/new")({
  component: ClaimMissionPage,
  errorComponent: (props) =>
    refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />,
});

type Mission = FunctionReturnType<typeof api.missions.get>;

function ClaimMissionPage() {
  const { missionId } = Route.useParams();
  const mission = useScopedMission(missionId);

  if (mission === null) return <NotFound />;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <PageHeader
        title={m["mission.claim"]()}
        meta={
          mission !== undefined && (
            <TextLink
              to="/c/$competitionId/missions/$missionId"
              params={{ competitionId: mission.competitionId, missionId: mission.missionId }}
            >
              {mission.title}
            </TextLink>
          )
        }
      />
      {mission === undefined ? (
        <LoadingView />
      ) : mission.canClaim ? (
        <ClaimForm mission={mission} />
      ) : (
        mission.claimBlockedBy !== undefined && (
          <p className="text-muted-foreground">{claimBlockedText(mission.claimBlockedBy)}</p>
        )
      )}
    </div>
  );
}

// The note, the linked Entries and the Evidence. The client checks the note's
// length and the image count before anything is uploaded; the server's
// refusals show under the form, and success opens the new claim.
function ClaimForm({ mission }: { mission: Mission }) {
  const navigate = useNavigate();
  const create = useMutation(api.missionClaims.create);
  const uploadImage = useUploadImage(mission.competitionId);
  const draft = useClaimDraft({ note: "", linked: [] });
  const { note, setNote, linked, setLinked, images, setImages } = draft;
  const { error, setError, pending, setPending, formRef, noteError, refuse } = draft;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const refused = claimRefusals(note, images.length);
    setError(refused.form);
    if (refuse(refused.note) || refused.form !== null) return;

    setPending(true);
    try {
      const storageIds = [];
      for (const { file } of images) storageIds.push(await uploadImage(file));
      const claimId = await create({
        missionId: mission.missionId,
        note,
        linkedEntryIds: linked,
        storageIds,
      });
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
    <form
      ref={formRef}
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-6"
    >
      <FormSection
        title={m["missionClaim.section.what"]()}
        reason={m["missionClaim.section.whatReason"]()}
      >
        <ClaimNoteField value={note} onChange={setNote} error={noteError} />
      </FormSection>
      <FormSection
        title={m["missionClaim.section.entries"]()}
        reason={m["missionClaim.section.entriesReason"]()}
      >
        <LinkedEntriesPicker
          competitionId={mission.competitionId}
          timeZone={mission.timezone}
          value={linked}
          onChange={setLinked}
        />
      </FormSection>
      <FormSection
        title={m["missionClaim.section.proof"]()}
        reason={m["missionClaim.section.proofReason"]()}
      >
        <div className="flex flex-col gap-1">
          <EvidencePicker value={images} onChange={setImages} />
          <p className="text-caption text-muted-foreground">
            {m["missionClaim.tooManyImages"]({ max: CLAIM_EVIDENCE_MAX })}
          </p>
        </div>
      </FormSection>

      <FormActions
        submit={m["mission.claim"]()}
        pending={pending}
        cancel={{
          to: "/c/$competitionId/missions/$missionId",
          params: { competitionId: mission.competitionId, missionId: mission.missionId },
        }}
        alert={error !== null && <InlineAlert focus>{error}</InlineAlert>}
      />
    </form>
  );
}
