import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { ActionButton } from "../../../components/ActionButton";
import { InlineRefusal, useInlineRefusal } from "../../../components/InlineRefusal";
import { LoadingView } from "../../../components/LoadingView";
import { type JoinPolicy, TeamFields, teamNameValid } from "../../../teams/TeamFields";
import type { Team } from "../../../teams/TeamDetails";

// Edit Team: the Captain renames the viewer's Team or changes its JoinPolicy.
// Only a Captain is offered the way here; the server refuses anyone else, and a
// taken name, inline under Save. Once the write lands the modal pops back to My Team.
export default function EditTeam() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const teamId = viewer !== undefined && "teamId" in viewer ? (viewer.teamId as Id<"teams"> | undefined) : undefined;
  const team = useQuery(api.teams.get, teamId === undefined ? "skip" : { teamId });

  if (team === undefined) return <LoadingView />;
  return <EditTeamForm team={team} />;
}

// Seeded once from the Team as it was on opening: a live update does not
// overwrite what the Captain is typing.
function EditTeamForm({ team }: { team: Team }) {
  const update = useMutation(api.teams.update);
  const router = useRouter();
  const { message, pending, run } = useInlineRefusal();
  const [name, setName] = useState(team.name);
  const [joinPolicy, setJoinPolicy] = useState<JoinPolicy>(team.joinPolicy);
  const [invalidName, setInvalidName] = useState(false);

  const save = async () => {
    const trimmed = name.trim();
    const invalid = !teamNameValid(trimmed);
    setInvalidName(invalid);
    if (invalid) return;
    if (await run(() => update({ teamId: team.teamId, name: trimmed, joinPolicy }))) {
      router.dismissTo("/team");
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-6" keyboardShouldPersistTaps="handled">
      <TeamFields name={name} onChangeName={setName} joinPolicy={joinPolicy} onChangeJoinPolicy={setJoinPolicy} />
      <View className="gap-2">
        <ActionButton label={m["teams.save"]()} pending={pending} onPress={() => void save()} />
        <InlineRefusal message={invalidName ? m["error.invalidName"]() : message} />
      </View>
    </ScrollView>
  );
}
