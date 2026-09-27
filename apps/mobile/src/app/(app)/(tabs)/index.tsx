import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { formatInstant } from "../../../competition/format";
import { type CompetitionRow, useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { STATUS_LABEL } from "../../../competition/status";
import { LinkButton } from "../../../components/LinkButton";

type Viewer = FunctionReturnType<typeof api.users.viewer>;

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

      <MembershipCard competition={competition} viewer={viewer} />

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

// The viewer's own Team, or for a Spectator the way into one while registration
// is open and a read-only line after it. Nothing until the Membership is known.
function MembershipCard({ competition, viewer }: { competition: CompetitionRow; viewer: Viewer | undefined }) {
  if (viewer === undefined || !("membership" in viewer)) return null;
  if (viewer.teamId !== undefined) {
    return <TeamCard teamId={viewer.teamId as Id<"teams">} captain={viewer.membership === "captain"} />;
  }
  if (competition.status !== "registration") {
    return <Text className="font-sans text-muted-foreground">{m["overview.spectatorReadOnly"]()}</Text>;
  }
  return (
    <View className="gap-3 rounded-lg border border-border bg-card p-4">
      <View className="gap-1">
        <Text className="font-sans font-medium text-card-foreground">{m["overview.joinTitle"]()}</Text>
        <Text className="font-sans text-muted-foreground">{m["overview.joinBody"]()}</Text>
      </View>
      <LinkButton href="/teams/new" label={m["teams.create"]()} />
      <LinkButton href="/teams" label={m["teams.browse"]()} />
    </View>
  );
}

// On the phone the card opens My Team, not the Team screen.
function TeamCard({ teamId, captain }: { teamId: Id<"teams">; captain: boolean }) {
  const team = useQuery(api.teams.get, { teamId });

  return (
    <View className="gap-3 rounded-lg border border-border bg-card p-4">
      {team === undefined ? (
        <Text accessibilityLiveRegion="polite" className="font-sans text-muted-foreground">
          {m["common.loading"]()}
        </Text>
      ) : (
        <>
          <View className="gap-1">
            <Text className="font-sans font-medium text-card-foreground">{team.name}</Text>
            <View className="flex-row gap-4">
              <Text className="font-sans text-muted-foreground">
                {m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}
              </Text>
              <Text className="font-sans text-muted-foreground">
                {captain ? m["teams.role.captain"]() : m["teams.role.member"]()}
              </Text>
            </View>
          </View>
          <LinkButton href="/team" label={m["overview.teamCardLink"]()} />
        </>
      )}
    </View>
  );
}
