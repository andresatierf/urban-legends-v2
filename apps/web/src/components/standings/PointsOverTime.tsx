import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { PointsChart, type PointsHistory } from "./PointsChart";
import { LatestTotalsTable } from "./LatestTotalsTable";
import { latestTotals, pointsChartLabel } from "./pointsSummary";

// The chart and its placeholder share one height: h-60 is 240px.
const CHART_HEIGHT = 240;

// No Team has a point on any day: nothing to chart yet.
const isEmpty = (history: PointsHistory) =>
  history.series.every(({ totals }) => totals.every((total) => total === 0));

/**
 * The body of the Overview's Points over time section: a fixed-height
 * placeholder while `standings.history` loads, so the page does not jump, then
 * the chart, or a line saying no points have been scored yet.
 */
export function PointsOverTime({
  competitionId,
  myTeamId,
}: {
  competitionId: Id<"competitions">;
  /** The viewer's own Team, for a Player; undefined for anyone else. */
  myTeamId: string | undefined;
}) {
  const history = useQuery(api.standings.history, { competitionId });
  if (history === undefined) {
    return <div className="h-60" aria-busy="true" />;
  }
  if (isEmpty(history)) {
    return <p className="text-body text-muted-foreground">{m["overview.noPointsYet"]()}</p>;
  }
  return (
    <>
      <PointsChart
        history={history}
        myTeamId={myTeamId}
        height={CHART_HEIGHT}
        ariaLabel={pointsChartLabel(history, myTeamId)}
      />
      <LatestTotalsTable rows={latestTotals(history)} />
    </>
  );
}
