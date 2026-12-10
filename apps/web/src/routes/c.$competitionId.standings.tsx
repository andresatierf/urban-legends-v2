import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { EmptyState, LoadingView } from "~/components/states";
import { useCompetitionScope } from "~/lib/competitionScope";

export const Route = createFileRoute("/c/$competitionId/standings")({
  component: Standings,
});

const nameLink = "truncate font-semibold text-primary underline-offset-4 hover:underline";

// The live Teams by total, read from the Standings aggregate, so a ledger write
// anywhere re-ranks the page in place. Tied Teams share a rank, and each row
// below the leader shows how far it trails the row above. The viewer's own
// Team is marked.
function Standings() {
  const { competition, teamId } = useCompetitionScope();
  const competitionId = competition._id;
  const standings = useQuery(api.standings.forCompetition, { competitionId });

  // The heading waits for the read: an ended Competition's reads Final standings.
  if (standings === undefined) return <LoadingView />;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <h1 className="text-heading font-semibold tracking-tight">
        {standings.final ? m["standings.finalTitle"]() : m["section.standings"]()}
      </h1>
      {standings.rows.length === 0 ? (
        <EmptyState title={m["standings.emptyTitle"]()} body={m["standings.emptyBody"]()} />
      ) : (
        <ol className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
          {standings.rows.map((row, index) => (
            <li key={row.teamId} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
              <span className="w-10 font-semibold tabular-nums">
                {m["standings.rank"]({ rank: row.rank })}
              </span>
              <Link
                to="/c/$competitionId/teams/$teamId"
                params={{ competitionId, teamId: row.teamId }}
                className={`${nameLink} min-w-0 flex-1`}
              >
                {row.name}
              </Link>
              {row.teamId === teamId && (
                <span className="text-caption text-muted-foreground">
                  {m["standings.yourTeam"]()}
                </span>
              )}
              <span className="text-body tabular-nums">
                {m["standings.points"]({ count: row.total })}
              </span>
              {row.gapToNext !== undefined && (
                <span className="text-body text-muted-foreground tabular-nums">
                  {m["standings.gap"]({
                    gap: row.gapToNext,
                    rank: standings.rows[index - 1]!.rank,
                  })}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
