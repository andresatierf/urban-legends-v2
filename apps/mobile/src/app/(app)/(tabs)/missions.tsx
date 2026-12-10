import { api } from "@urban-legends/backend/api";
import { teamClaimStateText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Link } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { LoadingView } from "../../../components/LoadingView";
import { MISSION_STATUS_LABEL, missionWindow } from "../../../missions/MissionParts";

type Row = FunctionReturnType<typeof api.missions.list>[number];

// The selected Competition's published Missions, for every viewer: open ones
// ending soonest first, then closed ones most recently ended first, as
// missions.list orders them. A viewer on a live Team also sees its claim state.
export default function Missions() {
  const competition = useCompetition();
  const missions = useQuery(api.missions.list, { competitionId: competition._id });

  if (missions === undefined) return <LoadingView />;
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-6">
      <Text className="font-sans text-body font-regular text-muted-foreground">
        {m["competition.timesIn"]({ timezone: competition.timezone })}
      </Text>
      {missions.length === 0 ? (
        <View className="gap-1">
          <Text
            accessibilityRole="header"
            className="font-sans text-title font-semibold text-foreground"
          >
            {m["mission.emptyTitle"]()}
          </Text>
          <Text className="font-sans font-regular text-muted-foreground">
            {m["mission.emptyBody"]()}
          </Text>
        </View>
      ) : (
        missions.map((row) => (
          <MissionRow key={row.missionId} row={row} timezone={competition.timezone} />
        ))
      )}
    </ScrollView>
  );
}

function MissionRow({ row, timezone }: { row: Row; timezone: string }) {
  return (
    <Link
      href={{ pathname: "/missions/[missionId]", params: { missionId: row.missionId } }}
      asChild
    >
      <Pressable
        testID={`mission-${row.missionId}`}
        accessibilityRole="link"
        className="gap-2 rounded-lg border border-border bg-card p-4"
      >
        <View className="flex-row items-start justify-between gap-3">
          <Text className="flex-1 font-sans font-semibold text-card-foreground">{row.title}</Text>
          <Text className="font-sans text-body font-semibold text-card-foreground">
            {m["mission.points"]({ count: row.points })}
          </Text>
        </View>
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {missionWindow(row, timezone)}
        </Text>
        <View className="flex-row items-center justify-between gap-3">
          <Text className="font-sans text-body font-regular text-muted-foreground">
            {MISSION_STATUS_LABEL[row.status]()}
          </Text>
          {row.claimState !== undefined && (
            <Text className="font-sans text-body font-semibold text-primary">
              {teamClaimStateText(row.claimState)}
            </Text>
          )}
        </View>
      </Pressable>
    </Link>
  );
}
