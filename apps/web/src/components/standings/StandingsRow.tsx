import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";

/**
 * docs/design/components.md#domain-components: one Team in the Standings `ol`.
 * Its rank, the Team name link, a muted "Your team" marker, then its points and
 * its gap to the row above, all figures in `tabular-nums`. A Team sharing the
 * rank above it reads "tied" instead of a gap; the leader shows neither.
 */
export function StandingsRow({
  id,
  rank,
  name,
  points,
  gap,
  tied,
  mine,
}: {
  /** The row's id, so a link can jump to it. */
  id?: string;
  rank: number;
  /** The Team name, as a link to its page. */
  name: ReactNode;
  points: number;
  /** The gap to the row above, and that row's rank; none on the leader. */
  gap?: { points: number; rank: number } | undefined;
  tied: boolean;
  mine: boolean;
}) {
  return (
    <li
      id={id}
      className="flex min-h-(--row-height) flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2"
    >
      <span className="w-12 shrink-0 font-semibold tabular-nums">
        {m["standings.rank"]({ rank })}
      </span>
      <span className="flex min-w-0 flex-1 basis-48 flex-wrap items-baseline gap-x-3 gap-y-1">
        {name}
        {mine && (
          <span className="text-caption text-muted-foreground">{m["standings.yourTeam"]()}</span>
        )}
      </span>
      <span className="ml-auto flex flex-wrap items-baseline justify-end gap-x-4">
        <span className="text-caption text-muted-foreground tabular-nums">
          {tied
            ? m["standings.tied"]()
            : gap !== undefined && m["standings.gap"]({ gap: gap.points, rank: gap.rank })}
        </span>
        <span className="font-semibold tabular-nums">
          {m["standings.points"]({ count: points })}
        </span>
      </span>
    </li>
  );
}
