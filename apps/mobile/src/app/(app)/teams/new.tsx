import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useRouter } from "expo-router";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { useMutation } from "../../../lib/calls";
import { TeamFormSheet } from "../../../teams/TeamFormSheet";

// Creates a Team with the viewer as its Captain. Only a Spectator during
// registration is offered the way here; the server refuses anyone else inline.
// Once the write lands the viewer is a Captain: the sheet pops back to the
// tabs, which have switched to the player ones, on My Team.
export default function NewTeam() {
  const competition = useCompetition();
  const create = useMutation(api.teams.create);
  const router = useRouter();

  return (
    <TeamFormSheet
      title={m["teams.newTitle"]()}
      submitLabel={m["teams.submit"]()}
      initial={{ name: "", joinPolicy: "open" }}
      write={(fields) => create({ competitionId: competition._id, ...fields })}
      onDone={() => router.dismissTo("/team")}
    />
  );
}
