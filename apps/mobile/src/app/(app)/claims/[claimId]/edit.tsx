import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef } from "react";
import { EmptyState } from "../../../../components/EmptyState";
import { LoadingView } from "../../../../components/LoadingView";
import { ClaimForm } from "../../../../missions/ClaimForm";

function sameEntries(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((id) => b.includes(id));
}

// Edit claim: the creator or Captain changes a pending claim's note, links or
// Evidence. It says there is nothing to edit unless `canEdit`. Save sends
// `missionClaims.update` with only what changed (a new Evidence set only after
// Replace evidence), then `dismissTo`s the claim.
export default function EditClaim() {
  const { claimId } = useLocalSearchParams<{ claimId: string }>();
  const claim = useQuery(api.missionClaims.get, { claimId: claimId as Id<"missionClaims"> });
  const update = useMutation(api.missionClaims.update);
  const router = useRouter();
  // Once the form is up it stays, so a review meanwhile is refused inline.
  const formShown = useRef(false);

  if (claim === undefined) return <LoadingView />;
  if (claim.canEdit) formShown.current = true;
  if (!formShown.current) {
    return <EmptyState title={m["missionClaim.edit"]()} body={m["missionClaim.nothingToEdit"]()} />;
  }
  const initial = { note: claim.note ?? "", linkedEntryIds: claim.linkedEntries.map((entry) => entry.entryId) };
  return (
    <ClaimForm
      title={m["missionClaim.edit"]()}
      competitionId={claim.competitionId}
      timezone={claim.timezone}
      initial={initial}
      currentEvidenceIds={claim.evidence?.map((item) => item.evidenceId) ?? []}
      submitLabel={m["missionClaim.saveChanges"]()}
      onSubmit={async ({ note, linkedEntryIds, storageIds }) => {
        await update({
          claimId: claim.claimId,
          ...(note !== initial.note && { note }),
          ...(!sameEntries(linkedEntryIds, initial.linkedEntryIds) && { linkedEntryIds }),
          ...(storageIds !== undefined && { storageIds }),
        });
        router.dismissTo({ pathname: "/claims/[claimId]", params: { claimId: claim.claimId } });
      }}
    />
  );
}
