import type { Id } from "@urban-legends/backend/dataModel";
import { useLocalSearchParams } from "expo-router";
import { ScrollView } from "react-native";
import { TeamDetails } from "../../../teams/TeamDetails";

// Any Team of the selected Competition, pushed over the tabs.
export default function Team() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="grow p-6">
      <TeamDetails teamId={teamId as Id<"teams">} />
    </ScrollView>
  );
}
