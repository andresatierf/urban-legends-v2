import { m } from "@urban-legends/i18n";
import type { MouseEvent } from "react";
import { textLinkClass } from "~/components/ui/text-link";

type Row = { teamId: string; name: string; total: number; rank: number };

/** The id of a Team's row in the Standings `ol`, the lead sentence's jump target. */
export const standingsRowId = (teamId: string) => `team-${teamId}`;

// " (tied with bravo)", or " (tied with 2 other teams)" when more share its rank.
function tieText(rows: readonly Row[], mine: Row): string {
  const tied = rows.filter((row) => row.rank === mine.rank && row.teamId !== mine.teamId);
  if (tied.length === 0) return "";
  if (tied.length === 1) return m["standings.leadTiedWith"]({ name: tied[0]!.name });
  return m["standings.leadTiedWithMany"]({ count: tied.length });
}

// ", 10 points behind Alpha": the nearest Team above it; nothing for a leader.
function behindText(rows: readonly Row[], mine: Row): string {
  const ahead = rows.filter((row) => row.rank < mine.rank).at(-1);
  if (ahead === undefined) return "";
  return m["standings.leadBehind"]({ count: ahead.total - mine.total, name: ahead.name });
}

/** "Your team is #3 (tied with bravo), 10 points behind Alpha.", worded as on mobile. */
function leadSentence(rows: readonly Row[], mine: Row): string {
  return m["standings.lead"]({
    rank: mine.rank,
    tie: tieText(rows, mine),
    behind: behindText(rows, mine),
  });
}

// Moves focus to the Team's row link (and so its row into view, centred clear of the header and
// the bottom tabs); without script the anchor still jumps there.
function jumpToRow(event: MouseEvent<HTMLAnchorElement>, teamId: string) {
  const link = document.getElementById(standingsRowId(teamId))?.querySelector("a");
  if (link == null) return;
  event.preventDefault();
  link.focus({ preventScroll: true });
  link.scrollIntoView({ block: "center" });
}

/**
 * docs/design/screens.md#standings-your-team-pinned: one lead sentence under the `h1` saying
 * where the viewer's Team stands, with a link to its row. Nothing for a viewer with no Team.
 */
export function StandingsLead({
  rows,
  teamId,
}: {
  rows: readonly Row[];
  teamId: string | undefined;
}) {
  const mine = rows.find((row) => row.teamId === teamId);
  if (mine === undefined) return null;
  return (
    <p className="text-lead">
      {leadSentence(rows, mine)}{" "}
      <a
        href={`#${standingsRowId(mine.teamId)}`}
        className={textLinkClass}
        onClick={(event) => jumpToRow(event, mine.teamId)}
      >
        {m["standings.showInStandings"]()}
      </a>
    </p>
  );
}
