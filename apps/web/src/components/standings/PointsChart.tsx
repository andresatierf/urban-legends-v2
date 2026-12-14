import { lineY } from "@tanstack/charts/line";
import { Chart } from "@tanstack/charts/react";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { defineChart } from "@tanstack/charts/scene";
import { tooltip } from "@tanstack/charts/tooltip";
import type { ChartPoint } from "@tanstack/charts/types";
import type { api } from "@urban-legends/backend/api";
import { getLocale, m } from "@urban-legends/i18n";
import type { FunctionReturnType } from "convex/server";
import { scaleUtc } from "d3-scale";
import { useMemo } from "react";

export type PointsHistory = FunctionReturnType<typeof api.standings.history>;

/** One Team's cumulative total at the end of one day: one point of its line. */
type PointsDatum = { teamId: string; name: string; date: Date; total: number };

// The most day labels the axis shows; a longer Competition gets evenly spaced ones.
const MAX_TICKS = 6;

// A "YYYY-MM-DD" day key as UTC midnight: the axis is calendar days, not instants.
const utcDay = (key: string) => new Date(`${key}T00:00:00Z`);

/** Every Team's points, each Team's in day order, so each line runs left to right. */
function pointsData(history: PointsHistory): PointsDatum[] {
  const dates = history.days.map(utcDay);
  return history.series.flatMap(({ teamId, name, totals }) =>
    totals.map((total, index) => ({ teamId, name, date: dates[index]!, total })),
  );
}

// At most MAX_TICKS days, first and last included, evenly spaced between.
function tickDates(days: readonly string[]): Date[] {
  const step = Math.max(1, Math.ceil((days.length - 1) / (MAX_TICKS - 1)));
  const picked = days.filter((_, index) => index % step === 0);
  if (picked.at(-1) !== days.at(-1)) picked.push(days.at(-1)!);
  return picked.map(utcDay);
}

// The keyboard- or pointer-focused point: its day, and its Team with that day's total.
function focusedPoint([point]: readonly ChartPoint<PointsDatum>[], dayLabel: Intl.DateTimeFormat) {
  if (point === undefined) return { rows: [] };
  const { name, date, total } = point.datum;
  const value = m["standings.points"]({ count: total });
  return { title: dayLabel.format(date), rows: [{ label: name, value, active: true }] };
}

/**
 * Each live Team's cumulative points per day as a straight-segment line, every
 * one muted: Teams are told apart by name, never by colour
 * (docs/design/tokens.md). Width follows the container, height is fixed; give a
 * flex or grid parent `min-w-0` so it can shrink.
 *
 * The definition is built from data only, so emphasis for the viewer's Team,
 * focus states and a tooltip can be added as further marks and definition
 * options without changing the callers' data.
 */
export function PointsChart({
  history,
  ariaLabel,
  height = 240,
}: {
  history: PointsHistory;
  ariaLabel: string;
  height?: number;
}) {
  const locale = getLocale();
  const definition = useMemo(() => {
    const dayLabel = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
    return defineChart({
      marks: [
        lineY(pointsData(history), {
          id: "teams",
          x: "date",
          y: "total",
          z: "teamId",
          key: (point) => `${point.teamId}:${point.date.getTime()}`,
          stroke: "var(--muted-foreground)",
          strokeWidth: 1.5,
        }),
      ],
      scales: {
        x: {
          scale: scaleUtc,
          axis: { ticks: { values: tickDates(history.days), format: (d) => dayLabel.format(d) } },
        },
        y: { scale: scaleLinear, nice: true, grid: true },
      },
      // Keyboard visits every Team's point (arrows, Home/End), not one stop per
      // day, and the tooltip's live region announces it.
      focus: "nearest-x",
      tooltip: { use: tooltip, content: (points) => focusedPoint(points, dayLabel) },
    });
  }, [history, locale]);

  return (
    <div className="min-w-0 text-muted-foreground">
      <Chart definition={definition} height={height} ariaLabel={ariaLabel} />
    </div>
  );
}
