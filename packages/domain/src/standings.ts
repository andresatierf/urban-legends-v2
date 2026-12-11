import { m } from "@urban-legends/i18n";

// How Standings rank a Competition's Teams: by total, highest first, with equal
// totals sharing a rank (30, 30, 10 ranks 1, 1, 3) and listed by name ignoring
// case. Web, mobile and the competitionEnded notification all rank through here.

/**
 * Ranks `totals` into Standings order without touching the input. Each row
 * gains its `rank`, and every row below the lead a `gapToNext`: the points
 * between it and the row above, 0 within a tie. A leader, tied or not, has none.
 */
export function rankStandings<T extends { teamId: string; name: string; total: number }>(
  totals: readonly T[],
): (T & { rank: number; gapToNext?: number })[] {
  const sorted = [...totals].sort(
    (a, b) => b.total - a.total || a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
  );

  return sorted.map((row, index) => {
    const rank = 1 + sorted.filter((other) => other.total > row.total).length;
    if (rank === 1) return { ...row, rank };
    return { ...row, rank, gapToNext: sorted[index - 1]!.total - row.total };
  });
}

type RankedRow = { teamId: string; name: string; total: number; rank: number };

// " (tied with bravo)", or " (tied with 2 other teams)" when more share its rank.
function tieText(rows: readonly RankedRow[], mine: RankedRow): string {
  const tied = rows.filter((row) => row.rank === mine.rank && row.teamId !== mine.teamId);
  if (tied.length === 0) return "";
  if (tied.length === 1) return m["standings.leadTiedWith"]({ name: tied[0]!.name });
  return m["standings.leadTiedWithMany"]({ count: tied.length });
}

// ", 10 points behind Alpha": the nearest Team above it; nothing for a leader.
function behindText(rows: readonly RankedRow[], mine: RankedRow): string {
  const ahead = rows.filter((row) => row.rank < mine.rank).at(-1);
  if (ahead === undefined) return "";
  return m["standings.leadBehind"]({ count: ahead.total - mine.total, name: ahead.name });
}

/**
 * docs/design/screens.md#standings-your-team-pinned: the lead sentence under the Standings
 * heading, "Your team is #3 (tied with bravo), 10 points behind Alpha.", for ranked `rows`.
 * Undefined when the viewer has no Team in them. Both apps word it through here.
 */
export function standingsLead(
  rows: readonly RankedRow[],
  teamId: string | undefined,
): string | undefined {
  const mine = rows.find((row) => row.teamId === teamId);
  if (mine === undefined) return undefined;
  return m["standings.lead"]({
    rank: mine.rank,
    tie: tieText(rows, mine),
    behind: behindText(rows, mine),
  });
}
