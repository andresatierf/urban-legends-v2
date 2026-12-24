import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { claimChanges } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { EmptyState } from "../../../../components/EmptyState";
import { Loading } from "../../../../components/Loading";
import { useStaysOpen } from "../../../../forms/Form";
import { useMutation } from "../../../../lib/calls";
import { ClaimForm } from "../../../../missions/ClaimForm";
import { claimFormStart } from "../../../../missions/claimEdits";

// Edit claim: the creator or Captain changes a pending claim's note, links or
// Evidence. It says there is nothing to edit unless `canEdit`. Save sends
// `missionClaims.update` with only what changed (a new Evidence set only after
// Replace evidence), then `dismissTo`s the claim.
export default function EditClaim() {
  const { claimId } = useLocalSearchParams<{ claimId: string }>();
  const claim = useQuery(api.missionClaims.get, { claimId: claimId as Id<"missionClaims"> });
  const update = useMutation(api.missionClaims.update);
  const router = useRouter();
  const formShown = useStaysOpen(claim?.canEdit);

  if (claim === undefined) return <Loading />;
  if (!formShown) {
    return <EmptyState title={m["missionClaim.edit"]()} body={m["missionClaim.nothingToEdit"]()} />;
  }
  const { initial, currentEvidenceIds } = claimFormStart(claim);
  return (
    <ClaimForm
      title={m["missionClaim.edit"]()}
      competitionId={claim.competitionId}
      timezone={claim.timezone}
      initial={initial}
      currentEvidenceIds={currentEvidenceIds}
      submitLabel={m["missionClaim.saveChanges"]()}
      onSubmit={async (submission) => {
        // The form sends its note as typed, so whitespace around it counts as a change.
        const changes = claimChanges(initial, submission, { ignoreNoteWhitespace: false });
        await update({ claimId: claim.claimId, ...changes });
        router.dismissTo({ pathname: "/claims/[claimId]", params: { claimId: claim.claimId } });
      }}
    />
  );
}
