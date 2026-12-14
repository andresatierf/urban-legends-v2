import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { useCompetitionScope } from "~/lib/competitionScope";
import { PointsChart, type PointsHistory } from "./PointsChart";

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
export function PointsOverTime({ competitionId }: { competitionId: Id<"competitions"> }) {
  const history = useQuery(api.standings.history, { competitionId });
  const { membership, teamId } = useCompetitionScope();
  if (history === undefined) {
    return <div className="h-60" aria-busy="true" />;
  }
  if (isEmpty(history)) {
    return <p className="text-body text-muted-foreground">{m["overview.noPointsYet"]()}</p>;
  }
  return (
    <PointsChart
      history={history}
      myTeamId={membership === "spectator" ? undefined : teamId}
      height={CHART_HEIGHT}
      ariaLabel={m["overview.pointsOverTime"]()}
    />
  );
}
