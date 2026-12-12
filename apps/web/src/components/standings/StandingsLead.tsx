import { standingsLead } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import type { MouseEvent } from "react";
import { textLinkClass } from "~/components/ui/text-link";

type Row = { teamId: string; name: string; total: number; rank: number };

/** The id of a Team's row in the Standings `ol`, the lead sentence's jump target. */
export const standingsRowId = (teamId: string) => `team-${teamId}`;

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
  const lead = standingsLead(rows, teamId);
  if (lead === undefined || teamId === undefined) return null;
  return (
    <p className="text-lead">
      {lead}{" "}
      <a
        href={`#${standingsRowId(teamId)}`}
        className={textLinkClass}
        onClick={(event) => jumpToRow(event, teamId)}
      >
        {m["standings.showInStandings"]()}
      </a>
    </p>
  );
}
