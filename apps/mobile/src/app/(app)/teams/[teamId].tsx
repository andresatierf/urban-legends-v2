import type { Id } from "@urban-legends/backend/dataModel";
import { useLocalSearchParams } from "expo-router";
import { TeamDetails } from "../../../teams/TeamDetails";

// Any Team of the selected Competition, pushed over the tabs: its public
// roster and points breakdown, with no actions.
export default function Team() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();

  return <TeamDetails teamId={teamId as Id<"teams">} />;
}
