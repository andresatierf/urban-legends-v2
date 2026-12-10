import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { formatInstant } from "../competition/format";
import { useCompetition } from "../competition/SelectedCompetitionProvider";
import { EmptyState } from "../components/EmptyState";
import { LoadingView } from "../components/LoadingView";
import { UserIdentity } from "../components/UserIdentity";
import { TeamPoints } from "./TeamPoints";

export type Team = FunctionReturnType<typeof api.teams.get>;
export type RosterMember = Team["roster"][number];
type Points = FunctionReturnType<typeof api.standings.forTeam>;

/**
 * One Team of the selected Competition and its live roster, Captain first: the
 * body of both the Team screen and My Team. Its rank and total come from the
 * Standings aggregate, broken down on each roster row, then the Users who left
 * with points still on it, then its Team-level awards: the lines add up to the
 * total. teams.get and standings.forTeam refuse a Team the viewer may not see,
 * and useQuery throws that to the (app) ErrorBoundary. My Team adds
 * its actions through `memberActions`, at the end of each roster row, and
 * `children`, after the roster; the Team screen passes neither.
 */
export function TeamDetails({
  teamId,
  memberActions,
  children,
}: {
  teamId: Id<"teams">;
  memberActions?: (member: RosterMember, team: Team) => ReactNode;
  children?: (team: Team) => ReactNode;
}) {
  const competition = useCompetition();
  const team = useQuery(api.teams.get, { teamId });
  const points = useQuery(api.standings.forTeam, { teamId });

  if (team === undefined || points === undefined) return <LoadingView />;
  // Ids never cross Competitions: another one's Team is not this one's.
  if (team.competitionId !== competition._id) {
    return <EmptyState title={m["shell.notFoundTitle"]()} body={m["shell.notFoundBody"]()} />;
  }
  return (
    <LoadedTeamDetails
      team={team}
      points={points}
      memberActions={memberActions}
      footer={children}
    />
  );
}

function LoadedTeamDetails({
  team,
  points,
  memberActions,
  footer,
}: {
  team: Team;
  points: Points;
  memberActions?: (member: RosterMember, team: Team) => ReactNode;
  footer?: (team: Team) => ReactNode;
}) {
  const competition = useCompetition();
  const memberPoints = new Map(points.members.map((member) => [member.userId, member.total]));

  return (
    <View className="gap-6">
      <View className="gap-1">
        <Text
          accessibilityRole="header"
          className="font-sans text-heading font-semibold text-foreground"
        >
          {team.name}
        </Text>
        <View className="flex-row gap-4">
          <Text className="font-sans font-regular text-muted-foreground">
            {m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}
          </Text>
          <Text className="font-sans font-regular text-muted-foreground">
            {m[`teams.joinPolicy.${team.joinPolicy}`]()}
          </Text>
        </View>
        <TeamPoints testID="team-points" rank={points.rank} total={points.total} />
      </View>
      <View className="gap-3">
        <Text
          accessibilityRole="header"
          className="font-sans text-title font-semibold text-foreground"
        >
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
                <Text className="font-sans text-body font-semibold text-primary">
                  {m["teams.role.captain"]()}
                </Text>
              )}
              <Text className="ml-auto font-sans text-body font-regular text-card-foreground">
                {m["standings.points"]({ count: memberPoints.get(member.userId) ?? 0 })}
              </Text>
            </View>
            <Text className="font-sans text-body font-regular text-muted-foreground">
              {m["teams.joinedOn"]({ date: formatInstant(member.joinedAt, competition.timezone) })}
            </Text>
            {memberActions?.(member, team)}
          </View>
        ))}
      </View>
      {points.formerMembers.length > 0 && (
        <View className="gap-3">
          <Text
            accessibilityRole="header"
            className="font-sans text-title font-semibold text-foreground"
          >
            {m["teams.formerMembers"]()}
          </Text>
          {points.formerMembers.map((former) => (
            <View
              key={former.userId}
              testID={`former-${former.userId}`}
              className="flex-row items-center gap-3 rounded-lg border border-border bg-card p-4"
            >
              <UserIdentity user={former.user} />
              <Text className="ml-auto font-sans text-body font-regular text-card-foreground">
                {m["standings.points"]({ count: former.total })}
              </Text>
            </View>
          ))}
        </View>
      )}
      <View testID="team-awards" className="flex-row items-center gap-3">
        <Text className="font-sans font-regular text-muted-foreground">
          {m["teams.teamAwards"]()}
        </Text>
        <Text className="ml-auto font-sans text-body font-regular text-foreground">
          {m["standings.points"]({ count: points.teamAwards })}
        </Text>
      </View>
      {footer?.(team)}
    </View>
  );
}
