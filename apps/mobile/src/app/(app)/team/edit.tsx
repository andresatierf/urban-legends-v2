import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { teamIdIn } from "../../../competition/standing";
import { Loading } from "../../../components/Loading";
import { useMutation } from "../../../lib/calls";
import { TeamFormSheet } from "../../../teams/TeamFormSheet";

// Edit Team: the Captain renames the viewer's Team or changes its JoinPolicy.
// Only a Captain is offered the way here; the server refuses anyone else, and a
// taken name, inline above Save. The fields are seeded once from the Team as it
// was on opening, so a live update does not overwrite what the Captain is
// typing. Once the write lands the sheet pops back to My Team.
export default function EditTeam() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const teamId = teamIdIn(viewer);
  const team = useQuery(api.teams.get, teamId === undefined ? "skip" : { teamId });
  const update = useMutation(api.teams.update);
  const router = useRouter();

  if (team === undefined) return <Loading />;
  return (
    <TeamFormSheet
      title={m["teams.edit"]()}
      submitLabel={m["teams.save"]()}
      initial={{ name: team.name, joinPolicy: team.joinPolicy }}
      write={(fields) => update({ teamId: team.teamId, ...fields })}
      onDone={() => router.dismissTo("/team")}
    />
  );
}
