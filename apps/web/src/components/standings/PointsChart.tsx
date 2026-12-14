import { lineY } from "@tanstack/charts/line";
import { decorative } from "@tanstack/charts/mark/decorative";
import { Chart } from "@tanstack/charts/react";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { defineChart } from "@tanstack/charts/scene";
import { text } from "@tanstack/charts/text";
import { tooltip } from "@tanstack/charts/tooltip";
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

// A hovered or focused line is raised: drawn darker and thicker while the
// rest dim. Paint order stays put; the tooltip names its Team.
const RAISE = [
  { when: { focus: "series" as const }, style: { stroke: "var(--foreground)", strokeWidth: 3.5 } },
  { when: { focus: "unmatched" as const }, style: { strokeOpacity: 0.35 } },
];

const LINE = {
  x: "date",
  y: "total",
  z: "teamId",
  key: (point: PointsDatum) => `${point.teamId}:${point.date.getTime()}`,
  states: RAISE,
} as const;

type Formats = { day: Intl.DateTimeFormat; total: Intl.NumberFormat };

/**
 * The tooltip for the focused point's day: headed by the focused Team, then
 * every Team's total that day, highest first, the viewer's Team marked.
 */
function dayTooltip(points: PointsDatum[], myTeamId: string | undefined, formats: Formats) {
  return (focused: PointsDatum) => {
    const day = points
      .filter((point) => point.date.getTime() === focused.date.getTime())
      .sort((a, b) => b.total - a.total);
    return {
      title: m["overview.chartFocus"]({
        team: focused.name,
        day: formats.day.format(focused.date),
      }),
      rows: day.map(({ teamId, name, total }) => ({
        label: teamId === myTeamId ? m["overview.chartYourTeam"]({ team: name }) : name,
        value: formats.total.format(total),
        active: teamId === focused.teamId,
      })),
    };
  };
}

/** The viewer's Team as a thick primary line labelled at its right end; everyone else muted. */
function teamMarks(points: PointsDatum[], myTeamId: string | undefined, formats: Formats) {
  const mine = points.filter((point) => point.teamId === myTeamId);
  return [
    lineY(
      points.filter((point) => point.teamId !== myTeamId),
      { ...LINE, id: "others", stroke: "var(--muted-foreground)", strokeWidth: 1.5 },
    ),
    lineY(mine, { ...LINE, id: "mine", stroke: "var(--primary)", strokeWidth: 3.5 }),
    decorative(
      text(mine.slice(-1), {
        id: "mine-label",
        x: "date",
        y: "total",
        text: (point) => `${point.name} ${formats.total.format(point.total)}`,
        anchor: "end",
        dy: -12,
        fill: "var(--primary)",
        fontWeight: 600,
      }),
    ),
  ];
}

// The library's tooltip card on the popover tokens, so it follows light and dark.
const TOOLTIP_THEME = [
  "[--ts-chart-tooltip-background:var(--popover)]",
  "[--ts-chart-tooltip-color:var(--popover-foreground)]",
  "[--ts-chart-tooltip-border:1px_solid_var(--border)]",
  "[--ts-chart-tooltip-shadow:var(--elevation)]",
  "[--ts-chart-tooltip-font:inherit]",
].join(" ");

// At most MAX_TICKS days, first and last included, evenly spaced between.
function tickDates(days: readonly string[]): Date[] {
  const step = Math.max(1, Math.ceil((days.length - 1) / (MAX_TICKS - 1)));
  const picked = days.filter((_, index) => index % step === 0);
  if (picked.at(-1) !== days.at(-1)) picked.push(days.at(-1)!);
  return picked.map(utcDay);
}

/**
 * Each live Team's cumulative points per day as a straight-segment line. Teams
 * are told apart by name and emphasis, never by colour (ADR-0012): the viewer's
 * Team, `myTeamId`, is the one primary line, labelled with its name and total;
 * with no `myTeamId` (a Spectator or manager) every line is muted. Hovering or
 * keyboard focus raises a line and opens the day's tooltip, every Team's total
 * highest first. Width follows the container, height is fixed; give a flex or
 * grid parent `min-w-0` so it can shrink.
 */
export function PointsChart({
  history,
  myTeamId,
  ariaLabel,
  height = 240,
}: {
  history: PointsHistory;
  myTeamId?: string | undefined;
  ariaLabel: string;
  height?: number;
}) {
  const locale = getLocale();
  const definition = useMemo(() => {
    const formats: Formats = {
      day: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }),
      total: new Intl.NumberFormat(locale),
    };
    const points = pointsData(history);
    const content = dayTooltip(points, myTeamId, formats);
    return defineChart({
      marks: teamMarks(points, myTeamId, formats),
      scales: {
        x: {
          scale: scaleUtc,
          axis: {
            ticks: { values: tickDates(history.days), format: (d) => formats.day.format(d) },
          },
        },
        y: { scale: scaleLinear, nice: true, grid: true },
      },
      // nearest-x, not group-x: the keyboard then reaches every Team's points.
      focus: "nearest-x",
      tooltip: {
        use: tooltip,
        content: (_points, { primaryPoint }) => content(primaryPoint!.datum as PointsDatum),
      },
    });
  }, [history, myTeamId, locale]);

  return (
    <div className={`min-w-0 text-muted-foreground ${TOOLTIP_THEME}`}>
      <Chart definition={definition} height={height} ariaLabel={ariaLabel} />
    </div>
  );
}
