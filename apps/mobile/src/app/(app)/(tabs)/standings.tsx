import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Tabs } from "expo-router";
import { useRef } from "react";
import { AccessibilityInfo, ScrollView, Text, View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { teamIdIn } from "../../../competition/standing";
import { EmptyState } from "../../../components/EmptyState";
import { RowList } from "../../../components/ListRow";
import { Loading } from "../../../components/Loading";
import { type Standing, StandingsRow } from "../../../components/StandingsRow";
import { TextLink } from "../../../components/TextLink";

type Standings = FunctionReturnType<typeof api.standings.forCompetition>;
type Row = Standings["rows"][number];

// The selected Competition's live Teams by total, read from the Standings
// aggregate, so a ledger write anywhere re-ranks the list in place
// (docs/design/screens.md#standings-your-team-pinned). A Player's list leads with
// a sentence on where their Team stands, linking to its row. Tied Teams share a
// rank and read "tied"; each other row below the leader shows how far it trails
// the row above. A row pushes that Team's screen. Headed Final standings once ended.
export default function Standings() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const standings = useQuery(api.standings.forCompetition, { competitionId: competition._id });

  // The viewer too, so the own Team is marked from the first rows.
  if (standings === undefined || viewer === undefined) return <Loading />;
  return (
    <>
      {standings.final && <Tabs.Screen options={{ headerTitle: m["standings.finalTitle"]() }} />}
      <StandingsBody rows={standings.rows} ownTeamId={teamIdIn(viewer)} />
    </>
  );
}

function StandingsBody({ rows, ownTeamId }: { rows: Row[]; ownTeamId: string | undefined }) {
  if (rows.length === 0) {
    return <EmptyState title={m["standings.emptyTitle"]()} body={m["standings.emptyBody"]()} />;
  }
  return <StandingsList rows={rows} ownTeamId={ownTeamId} />;
}

function StandingsList({ rows, ownTeamId }: { rows: Row[]; ownTeamId: string | undefined }) {
  const scroll = useRef<ScrollView>(null);
  const content = useRef<View>(null);
  const ownRow = useRef<View>(null);
  const lead = leadSentence(rows, ownTeamId);

  // Scroll the own row into view and move screen-reader focus onto it.
  const showOwnRow = () => {
    const row = ownRow.current;
    if (row === null) return;
    if (content.current !== null) {
      row.measureLayout(content.current, (_x, y) =>
        scroll.current?.scrollTo({ y, animated: true }),
      );
    }
    AccessibilityInfo.sendAccessibilityEvent(row, "focus");
  };

  return (
    <ScrollView ref={scroll} className="flex-1 bg-background">
      <View ref={content} className="gap-3 p-6">
        {lead !== undefined && (
          <View className="gap-2">
            <Text className="font-sans text-lead font-regular text-foreground">{lead}</Text>
            <TextLink label={m["standings.showInStandings"]()} onPress={showOwnRow} />
          </View>
        )}
        <RowList>
          {rows.map((row, index) => (
            <StandingsRow
              key={row.teamId}
              ref={row.teamId === ownTeamId ? ownRow : undefined}
              teamId={row.teamId}
              rank={row.rank}
              name={row.name}
              total={row.total}
              own={row.teamId === ownTeamId}
              standing={standingOf(row, rows[index - 1], rows[index + 1])}
            />
          ))}
        </RowList>
      </View>
    </ScrollView>
  );
}

// Tied with a neighbour, else trailing the row above by its gap; nothing for a lone leader.
function standingOf(row: Row, above: Row | undefined, below: Row | undefined): Standing {
  if ([above, below].some((other) => other?.rank === row.rank)) return { tied: true };
  if (above === undefined) return undefined;
  return { tied: false, gap: row.gapToNext ?? 0, rankAbove: above.rank };
}

// "Your team is #3 (tied with bravo), 10 points behind Alpha.": only for a viewer with a Team in the list.
function leadSentence(rows: Row[], ownTeamId: string | undefined) {
  const mine = rows.find((row) => row.teamId === ownTeamId);
  if (mine === undefined) return undefined;
  const tied = rows.filter((row) => row.rank === mine.rank && row !== mine);
  const above = rows.filter((row) => row.rank < mine.rank);
  const ahead = above[above.length - 1];
  return m["standings.lead"]({
    rank: mine.rank,
    tie: tieText(tied),
    behind:
      ahead === undefined
        ? ""
        : m["standings.leadBehind"]({ count: ahead.total - mine.total, name: ahead.name }),
  });
}

function tieText(tied: Row[]) {
  if (tied.length === 0) return "";
  if (tied.length === 1) return m["standings.leadTiedWith"]({ name: tied[0]!.name });
  return m["standings.leadTiedWithMany"]({ count: tied.length });
}
