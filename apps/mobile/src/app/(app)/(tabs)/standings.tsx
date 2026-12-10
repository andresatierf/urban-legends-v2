import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Link } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { teamIdIn } from "../../../competition/standing";
import { EmptyState } from "../../../components/EmptyState";
import { LoadingView } from "../../../components/LoadingView";

type Standings = FunctionReturnType<typeof api.standings.forCompetition>;
type Row = Standings["rows"][number];

// The selected Competition's live Teams by total, read from the Standings
// aggregate, so a ledger write anywhere re-ranks the list in place. Tied Teams
// share a rank, and each row below the leader shows how far it trails the row
// above. The viewer's own Team is marked; a row pushes that Team's screen.
export default function Standings() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const standings = useQuery(api.standings.forCompetition, { competitionId: competition._id });

  // The viewer too, so the own Team is marked from the first rows.
  if (standings === undefined || viewer === undefined) return <LoadingView />;
  if (standings.rows.length === 0) {
    return <EmptyState title={m["standings.emptyTitle"]()} body={m["standings.emptyBody"]()} />;
  }
  return <StandingsList standings={standings} ownTeamId={teamIdIn(viewer)} />;
}

function StandingsList({
  standings,
  ownTeamId,
}: {
  standings: Standings;
  ownTeamId: string | undefined;
}) {
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-3 p-6">
      {standings.final && (
        <Text
          accessibilityRole="header"
          className="font-sans text-heading font-semibold text-foreground"
        >
          {m["standings.finalTitle"]()}
        </Text>
      )}
      {standings.rows.map((row, index) => (
        <StandingRow
          key={row.teamId}
          row={row}
          rankAbove={standings.rows[index - 1]?.rank}
          own={row.teamId === ownTeamId}
        />
      ))}
    </ScrollView>
  );
}

function StandingRow({
  row,
  rankAbove,
  own,
}: {
  row: Row;
  rankAbove: number | undefined;
  own: boolean;
}) {
  return (
    <Link href={{ pathname: "/teams/[teamId]", params: { teamId: row.teamId } }} asChild>
      <Pressable
        testID={`standing-${row.teamId}`}
        accessibilityRole="link"
        accessibilityState={{ selected: own }}
        className={`flex-row items-center gap-4 rounded-lg border bg-card p-4 ${own ? "border-primary" : "border-border"}`}
      >
        <Text className="w-10 font-sans text-title font-semibold text-card-foreground">
          {m["standings.rank"]({ rank: row.rank })}
        </Text>
        <View className="flex-1 gap-1">
          <Text className="font-sans font-semibold text-card-foreground">{row.name}</Text>
          {own && (
            <Text className="font-sans text-body font-semibold text-primary">
              {m["standings.yourTeam"]()}
            </Text>
          )}
        </View>
        <View className="items-end gap-1">
          <Text className="font-sans font-semibold text-card-foreground">
            {m["standings.points"]({ count: row.total })}
          </Text>
          <Gap gap={row.gapToNext} rankAbove={rankAbove} />
        </View>
      </Pressable>
    </Link>
  );
}

// How far the row trails the one above; nothing for the leader.
function Gap({ gap, rankAbove }: { gap: number | undefined; rankAbove: number | undefined }) {
  if (gap === undefined || rankAbove === undefined) return null;
  return (
    <Text className="font-sans text-body font-regular text-muted-foreground">
      {m["standings.gap"]({ gap, rank: rankAbove })}
    </Text>
  );
}
