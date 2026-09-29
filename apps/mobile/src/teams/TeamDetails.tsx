import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Text, View } from "react-native";
import { formatInstant } from "../competition/format";
import { useCompetition } from "../competition/SelectedCompetitionProvider";
import { EmptyState } from "../components/EmptyState";
import { LoadingView } from "../components/LoadingView";
import { UserIdentity } from "../components/UserIdentity";

/**
 * One Team of the selected Competition and its live roster, Captain first: the
 * body of both the Team screen and My Team. teams.get refuses a Team the viewer
 * may not see, and useQuery throws that to the (app) ErrorBoundary.
 */
export function TeamDetails({ teamId }: { teamId: Id<"teams"> }) {
  const competition = useCompetition();
  const team = useQuery(api.teams.get, { teamId });

  if (team === undefined) return <LoadingView />;
  // Ids never cross Competitions: another one's Team is not this one's.
  if (team.competitionId !== competition._id) {
    return <EmptyState title={m["shell.notFoundTitle"]()} body={m["shell.notFoundBody"]()} />;
  }

  return (
    <View className="gap-6">
      <View className="gap-1">
        <Text accessibilityRole="header" className="font-heading text-2xl font-semibold text-foreground">
          {team.name}
        </Text>
        <View className="flex-row gap-4">
          <Text className="font-sans text-muted-foreground">
            {m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}
          </Text>
          <Text className="font-sans text-muted-foreground">{m[`teams.joinPolicy.${team.joinPolicy}`]()}</Text>
        </View>
      </View>
      <View className="gap-3">
        <Text accessibilityRole="header" className="font-heading text-lg font-semibold text-foreground">
          {m["teams.roster"]()}
        </Text>
        {team.roster.map((member) => (
          <View
            key={member.userId}
            testID={`roster-${member.userId}`}
            className="gap-1 rounded-lg border border-border bg-card p-4"
          >
            <View className="flex-row items-center gap-3">
              <UserIdentity user={member.user} />
              {member.role === "captain" && (
                <Text className="font-sans text-sm font-medium text-primary">{m["teams.role.captain"]()}</Text>
              )}
            </View>
            <Text className="font-sans text-sm text-muted-foreground">
              {m["teams.joinedOn"]({ date: formatInstant(member.joinedAt, competition.timezone) })}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
