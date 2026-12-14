import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { useToday } from "~/lib/today";
import { LatestTotalsTable } from "./LatestTotalsTable";
import { PointsChart, PointsChartPlaceholder } from "./PointsChart";
import { latestTotals, pointsChartLabel } from "./pointsSummary";

/**
 * The body of the Overview's Points over time section, charted up to today in
 * the Competition's timezone: a fixed-height placeholder while
 * `standings.history` loads, so the page does not jump, then the chart, or, while
 * the Ledger has no rows at all, a line saying no points have been scored yet.
 */
export function PointsOverTime({
  competitionId,
  timeZone,
  myTeamId,
}: {
  competitionId: Id<"competitions">;
  /** The Competition's timezone, whose calendar days the chart runs over. */
  timeZone: string;
  /** The viewer's own Team, for a Player; undefined for anyone else. */
  myTeamId: Id<"teams"> | undefined;
}) {
  const history = useQuery(api.standings.history, {
    competitionId,
    today: useToday(timeZone),
  });
  if (history === undefined) return <PointsChartPlaceholder />;
  if (history.ledgerEmpty) {
    return <p className="text-body text-muted-foreground">{m["standings.history.empty"]()}</p>;
  }
  const totals = latestTotals(history);
  return (
    <>
      <PointsChart
        history={history}
        myTeamId={myTeamId}
        ariaLabel={pointsChartLabel(totals, myTeamId)}
      />
      <LatestTotalsTable rows={totals} />
    </>
  );
}
