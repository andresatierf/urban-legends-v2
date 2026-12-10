import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { ScrollView, Text } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { teamIdIn } from "../../../competition/standing";
import { EmptyState } from "../../../components/EmptyState";
import { RowList } from "../../../components/ListRow";
import { LoadingView } from "../../../components/LoadingView";
import { type Standing, StandingsRow } from "../../../components/StandingsRow";

type Standings = FunctionReturnType<typeof api.standings.forCompetition>;
type Row = Standings["rows"][number];

// The selected Competition's live Teams by total, read from the Standings
// aggregate, so a ledger write anywhere re-ranks the list in place. Tied Teams
// share a rank and read "tied"; each other row below the leader shows how far
// it trails the row above. The viewer's own Team is marked; a row pushes that Team's screen.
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
  const { rows } = standings;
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
      <RowList>
        {rows.map((row, index) => (
          <StandingsRow
            key={row.teamId}
            teamId={row.teamId}
            rank={row.rank}
            name={row.name}
            total={row.total}
            own={row.teamId === ownTeamId}
            standing={standingOf(row, rows[index - 1], rows[index + 1])}
          />
        ))}
      </RowList>
    </ScrollView>
  );
}

// Tied with a neighbour, else trailing the row above by its gap; nothing for a lone leader.
function standingOf(row: Row, above: Row | undefined, below: Row | undefined): Standing {
  if ([above, below].some((other) => other?.rank === row.rank)) return { tied: true };
  if (above === undefined) return undefined;
  return { tied: false, gap: row.gapToNext ?? 0, rankAbove: above.rank };
}
