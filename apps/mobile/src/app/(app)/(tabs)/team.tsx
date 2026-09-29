import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { useQuery } from "convex/react";
import { ScrollView } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { LoadingView } from "../../../components/LoadingView";
import { CaptainJoinRequests } from "../../../teams/CaptainJoinRequests";
import { TeamDetails } from "../../../teams/TeamDetails";

// The viewer's own Team. The tab shows only for a Player or Captain, so a
// viewer without a Team is still loading. The Captain answers join requests
// and sends invites here while registration is open, the only time either lands.
export default function MyTeam() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });

  if (viewer === undefined || !("teamId" in viewer) || viewer.teamId === undefined) return <LoadingView />;
  const teamId = viewer.teamId as Id<"teams">;

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="grow gap-6 p-6">
      <TeamDetails teamId={teamId} />
      {viewer.membership === "captain" && competition.status === "registration" && (
        <CaptainJoinRequests teamId={teamId} />
      )}
    </ScrollView>
  );
}
