import type { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { getLocale, m } from "@urban-legends/i18n";
import type { FunctionReturnType } from "convex/server";

/** `standings.history`: each live Team's cumulative points per calendar day. */
export type PointsHistory = FunctionReturnType<typeof api.standings.history>;

/** A live Team's latest total: the last point of its line, which equals its Standings total. */
export type LatestTotal = { teamId: Id<"teams">; name: string; total: number };

/** Every live Team's latest total, in Standings order (the order `standings.history` returns). */
export const latestTotals = (history: PointsHistory): LatestTotal[] =>
  history.series.map(({ teamId, name, totals }) => ({ teamId, name, total: totals.at(-1) ?? 0 }));

// The Team or Teams on the top total, named in one sentence.
function leaderSentence(rows: readonly LatestTotal[]): string {
  const top = rows[0]!.total;
  const leaders = rows.filter(({ total }) => total === top).map(({ name }) => name);
  const points = m["standings.points"]({ count: top });
  if (leaders.length === 1) return m["standings.history.leader"]({ name: leaders[0]!, points });
  const names = new Intl.ListFormat(getLocale(), { type: "conjunction" }).format(leaders);
  return m["standings.history.leadersTied"]({ names, points });
}

/**
 * The chart's accessible name: what it compares, who leads, and for a Player
 * their own Team's total. The per-Team detail is in the hidden table beside it,
 * not here (ship-accessible-charts: do not put all the data into the name).
 * `rows` are the `latestTotals`, in Standings order.
 */
export function pointsChartLabel(
  rows: readonly LatestTotal[],
  myTeamId: Id<"teams"> | undefined,
): string {
  const mine = rows.find(({ teamId }) => teamId === myTeamId);
  const parts = [`${m["standings.history.title"]()}.`, leaderSentence(rows)];
  if (mine !== undefined) {
    const points = m["standings.points"]({ count: mine.total });
    parts.push(m["standings.history.yourTeamTotal"]({ name: mine.name, points }));
  }
  return parts.join(" ");
}
