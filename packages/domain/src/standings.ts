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
