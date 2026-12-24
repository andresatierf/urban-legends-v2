import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { rowTitleLink } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { StandingsLead, standingsRowId } from "~/components/standings/StandingsLead";
import { StandingsRow } from "~/components/standings/StandingsRow";
import { EmptyState, LoadingView } from "~/components/states";
import { useCompetitionScope } from "~/lib/competitionScope";

export const Route = createFileRoute("/c/$competitionId/standings")({
  component: Standings,
});

// The live Teams by total, read from the Standings aggregate, so a ledger write
// anywhere re-ranks the page in place. Tied Teams share a rank, and each row
// below the leader shows how far it trails the row above. The viewer's own
// Team is marked, and a lead sentence under the heading says where it stands.
function Standings() {
  const { competition, teamId } = useCompetitionScope();
  const standings = useQuery(api.standings.forCompetition, { competitionId: competition._id });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <PageHeader
        title={
          competition.status === "ended" ? m["standings.finalTitle"]() : m["section.standings"]()
        }
      />
      {standings === undefined ? (
        <LoadingView />
      ) : (
        <StandingsBody rows={standings.rows} competitionId={competition._id} teamId={teamId} />
      )}
    </div>
  );
}

type Rows = NonNullable<FunctionReturnType<typeof api.standings.forCompetition>>["rows"];

function StandingsBody({
  rows,
  competitionId,
  teamId,
}: {
  rows: Rows;
  competitionId: string;
  teamId: string | undefined;
}) {
  const { telemetry } = useRouter().options.context;
  return (
    <>
      <StandingsLead rows={rows} teamId={teamId} />
      {rows.length === 0 ? (
        <EmptyState sentence={m["standings.none"]()} />
      ) : (
        <ol className="flex flex-col border-t border-border">
          {rows.map((row, index) => {
            const above = rows[index - 1];
            return (
              <StandingsRow
                key={row.teamId}
                id={standingsRowId(row.teamId)}
                rank={row.rank}
                name={
                  <Link
                    to="/c/$competitionId/teams/$teamId"
                    params={{ competitionId, teamId: row.teamId }}
                    className={rowTitleLink}
                    // The Team page breaks its total down.
                    onClick={() =>
                      telemetry.capture("standings_breakdown_opened", { scope: "team" })
                    }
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
    </>
  );
}
