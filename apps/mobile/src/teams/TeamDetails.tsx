import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import type { ReactNode, Ref } from "react";
import { type ScrollView, Text, View } from "react-native";
import { formatInstant } from "../competition/format";
import { useCompetition } from "../competition/SelectedCompetitionProvider";
import { DetailScreen, DetailsSection, type Fact, Section } from "../components/DetailScreen";
import { EmptyState } from "../components/EmptyState";
import { Loading } from "../components/Loading";
import { UserIdentity } from "../components/UserIdentity";
import { displayName } from "../entries/EntryFields";

export type Team = FunctionReturnType<typeof api.teams.get>;
export type RosterMember = Team["roster"][number];
type Points = FunctionReturnType<typeof api.standings.forTeam>;

/**
 * One Team of the selected Competition as a detail page: the body of both the
 * Team screen and My Team. Details carries its size, JoinPolicy, rank and
 * total from the Standings aggregate; the total is broken down on each roster
 * row (Captain first), then the Users who left with points still on it, then
 * its Team awards: the lines add up to the total. teams.get and
 * standings.forTeam refuse a Team the viewer may not see, and useQuery throws
 * that to the (app) ErrorBoundary. My Team adds its actions through
 * `memberActions`, under each roster row, and `children`, after the roster;
 * the Team screen passes neither.
 */
export function TeamDetails({
  teamId,
  memberActions,
  children,
  ref,
}: {
  teamId: Id<"teams">;
  memberActions?: (member: RosterMember, team: Team) => ReactNode;
  children?: (team: Team) => ReactNode;
  ref?: Ref<ScrollView>;
}) {
  const competition = useCompetition();
  const team = useQuery(api.teams.get, { teamId });
  const points = useQuery(api.standings.forTeam, { teamId });

  if (team === undefined || points === undefined) return <Loading />;
  // Ids never cross Competitions: another one's Team is not this one's.
  if (team.competitionId !== competition._id) {
    return <EmptyState title={m["shell.notFoundTitle"]()} body={m["shell.notFoundBody"]()} />;
  }
  return (
    <LoadedTeam ref={ref} team={team} points={points} memberActions={memberActions}>
      {children}
    </LoadedTeam>
  );
}

function LoadedTeam({
  team,
  points,
  memberActions,
  children,
  ref,
}: {
  team: Team;
  points: Points;
  memberActions?: (member: RosterMember, team: Team) => ReactNode;
  children?: (team: Team) => ReactNode;
  ref?: Ref<ScrollView>;
}) {
  return (
    <DetailScreen ref={ref} title={team.name}>
      <DetailsSection facts={teamFacts(team, points)} />
      <Roster team={team} points={points} memberActions={memberActions} />
      <FormerMembers points={points} />
      {children?.(team)}
    </DetailScreen>
  );
}

function teamFacts(team: Team, points: Points): Fact[] {
  return [
    [
      m["teams.members"](),
      m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max }),
    ],
    [m["teams.joinPolicyLegend"](), m[`teams.joinPolicy.${team.joinPolicy}`]()],
    [
      m["teams.rank"](),
      points.rank === undefined ? undefined : m["standings.rank"]({ rank: points.rank }),
    ],
    [m["teams.points"](), m["standings.points"]({ count: points.total })],
    [m["teams.teamAwards"](), m["standings.points"]({ count: points.teamAwards })],
  ];
}

function Roster({
  team,
  points,
  memberActions,
}: {
  team: Team;
  points: Points;
  memberActions?: (member: RosterMember, team: Team) => ReactNode;
}) {
  const competition = useCompetition();
  const memberPoints = new Map(points.members.map((member) => [member.userId, member.total]));

  return (
    <Section title={m["teams.roster"]()}>
      <View className="border-t border-border">
        {team.roster.map((member) => (
          <View key={member.userId} className="gap-2 border-b border-border py-2">
            <BreakdownLine
              user={member.user}
              points={memberPoints.get(member.userId) ?? 0}
              mark={member.role === "captain" ? m["teams.role.captain"]() : undefined}
              note={m["teams.joinedOn"]({
                date: formatInstant(member.joinedAt, competition.timezone),
              })}
            />
            {memberActions?.(member, team)}
          </View>
        ))}
      </View>
    </Section>
  );
}

// The Users who left with points still on the Team; nothing when there are none.
function FormerMembers({ points }: { points: Points }) {
  if (points.formerMembers.length === 0) return null;
  return (
    <Section title={m["teams.formerMembers"]()}>
      <View className="border-t border-border">
        {points.formerMembers.map((former) => (
          <View key={former.userId} className="border-b border-border py-2">
            <BreakdownLine user={former.user} points={former.total} />
          </View>
        ))}
      </View>
    </Section>
  );
}

/**
 * One line of the Team's breakdown: a member or a former member, their points,
 * a `mark` beside the name (Captain) and a `note` under it (when they joined).
 * One screen-reader stop.
 */
function BreakdownLine({
  user,
  points,
  mark,
  note,
}: {
  user: RosterMember["user"];
  points: number;
  mark?: string;
  note?: string;
}) {
  const total = m["standings.points"]({ count: points });
  const label = [displayName(user), mark, total, note].filter(Boolean).join(", ");

  return (
    <View
      accessible
      aria-label={label}
      className="min-h-12 flex-row flex-wrap items-center gap-x-3 gap-y-1"
    >
      <View className="shrink">
        <UserIdentity user={user} />
      </View>
      {mark !== undefined && (
        <Text className="font-sans text-body font-semibold text-muted-foreground">{mark}</Text>
      )}
      <Text className="ml-auto font-sans text-body font-regular text-foreground tabular-nums">
        {total}
      </Text>
      {note !== undefined && (
        <Text className="w-full font-sans text-caption font-regular text-muted-foreground">
          {note}
        </Text>
      )}
    </View>
  );
}
