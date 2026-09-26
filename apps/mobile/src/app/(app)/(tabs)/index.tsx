import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { formatInstant } from "../../../competition/format";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { STATUS_LABEL } from "../../../competition/status";

export default function Home() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const { timezone } = competition;
  const at = (ms: number) => formatInstant(ms, timezone);

  // Reviewing and managing live on the web; the phone only points there.
  const holdsRole =
    viewer !== undefined &&
    "membership" in viewer &&
    (viewer.competitionRole !== undefined || viewer.systemRoles.includes("admin"));

  // Static `process.env.EXPO_PUBLIC_*` access: Expo inlines only that exact form.
  const openOnWeb = () => void Linking.openURL(`${process.env.EXPO_PUBLIC_WEB_URL}/c/${competition._id}`);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-6">
      <View className="gap-1">
        <Text accessibilityRole="header" className="font-heading text-2xl font-semibold text-foreground">
          {competition.name}
        </Text>
        <Text className="font-sans text-muted-foreground">{STATUS_LABEL[competition.status]()}</Text>
      </View>

      <View className="gap-1">
        <Text className="font-sans text-foreground">
          {m["competition.registrationPeriod"]({
            start: at(competition.registrationOpensAt),
            end: at(competition.registrationClosesAt),
          })}
        </Text>
        <Text className="font-sans text-foreground">
          {m["competition.scoringWindow"]({ start: at(competition.startsAt), end: at(competition.endsAt) })}
        </Text>
        <Text className="font-sans text-muted-foreground">{m["competition.timesIn"]({ timezone })}</Text>
      </View>

      {holdsRole && (
        <View className="gap-2 rounded-lg border border-border bg-card p-4">
          <Text className="font-sans text-card-foreground">{m["competition.roleHolder"]()}</Text>
          <Pressable accessibilityRole="link" onPress={openOnWeb}>
            <Text className="font-sans font-medium text-primary">{m["competition.openOnWeb"]()}</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}
