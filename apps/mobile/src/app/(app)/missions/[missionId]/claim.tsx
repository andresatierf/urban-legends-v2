import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type ClaimBlock, claimBlockedText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef } from "react";
import { EmptyState } from "../../../../components/EmptyState";
import { LoadingView } from "../../../../components/LoadingView";
import { ClaimForm } from "../../../../missions/ClaimForm";

// Claim Mission: the caller's Team claims an open Mission with a note, linked
// Entries and Evidence. A Mission the Team cannot claim says why, as the card
// does; one the viewer cannot read is notFound to the (app) ErrorBoundary. On
// success the modal replaces itself with the new claim.
export default function ClaimMission() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const mission = useQuery(api.missions.get, { missionId: missionId as Id<"missions"> });
  const create = useMutation(api.missionClaims.create);
  const router = useRouter();
  // Once the form is up it stays, so a claim made meanwhile is refused inline
  // rather than swapping the form out from under the Player.
  const formShown = useRef(false);

  if (mission === undefined) return <LoadingView />;
  if (mission.canClaim) formShown.current = true;
  if (!formShown.current) return <CannotClaim blockedBy={mission.claimBlockedBy} />;
  return (
    <ClaimForm
      title={m["missionClaim.claimTitle"]({ title: mission.title })}
      competitionId={mission.competitionId}
      timezone={mission.timezone}
      initial={{ note: "", linkedEntryIds: [] }}
      submitLabel={m["missionClaim.submit"]()}
      onSubmit={async ({ note, linkedEntryIds, storageIds = [] }) => {
        const claimId = await create({
          missionId: mission.missionId,
          ...(note.trim() !== "" && { note }),
          linkedEntryIds,
          storageIds,
        });
        router.replace({ pathname: "/claims/[claimId]", params: { claimId } });
      }}
    />
  );
}

// Why the Team cannot claim the Mission, as the card says it.
function CannotClaim({ blockedBy }: { blockedBy: ClaimBlock | undefined }) {
  const body =
    blockedBy === undefined || blockedBy === "notOnTeam"
      ? m["missionClaim.joinTeamFirst"]()
      : claimBlockedText(blockedBy);
  return <EmptyState title={m["missionClaim.cannotClaim"]()} body={body} />;
}
