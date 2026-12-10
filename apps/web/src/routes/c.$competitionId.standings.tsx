import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { rowTitleLink } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { StandingsRow } from "~/components/standings/StandingsRow";
import { EmptyState, LoadingView } from "~/components/states";
import { useCompetitionScope } from "~/lib/competitionScope";

export const Route = createFileRoute("/c/$competitionId/standings")({
  component: Standings,
});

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

  const rows = standings.rows;
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <PageHeader
        title={standings.final ? m["standings.finalTitle"]() : m["section.standings"]()}
      />
      {rows.length === 0 ? (
        <EmptyState title={m["standings.emptyTitle"]()} body={m["standings.emptyBody"]()} />
      ) : (
        <ol className="flex flex-col border-t border-border">
          {rows.map((row, index) => {
            const above = rows[index - 1];
            return (
              <StandingsRow
                key={row.teamId}
                rank={row.rank}
                name={
                  <Link
                    to="/c/$competitionId/teams/$teamId"
                    params={{ competitionId, teamId: row.teamId }}
                    className={rowTitleLink}
                  >
                    {row.name}
                  </Link>
                }
                points={row.total}
                tied={above?.rank === row.rank}
                gap={
                  above === undefined || row.gapToNext === undefined
                    ? undefined
                    : { points: row.gapToNext, rank: above.rank }
                }
                mine={row.teamId === teamId}
              />
            );
          })}
        </ol>
      )}
    </div>
  );
}
