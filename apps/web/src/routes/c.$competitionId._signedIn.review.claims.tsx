import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRef, useState } from "react";
import { EmptyState, LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatRelative } from "~/lib/datetime";

export const Route = createFileRoute("/c/$competitionId/_signedIn/review/claims")({
  component: ClaimQueue,
});

const PAGE = 20;

type Page = FunctionReturnType<typeof api.missionClaims.reviewQueue>;
type Row = Page["rows"][number];

// The Competition's pending MissionClaims, oldest made first, without the
// viewer's own Team (an Admin sees every one). Show more raises the limit of
// one live query, as the Entries queue does.
function ClaimQueue() {
  const { competition } = useCompetitionScope();
  const [limit, setLimit] = useState(PAGE);
  const result = useQuery(api.missionClaims.reviewQueue, { competitionId: competition._id, limit });
  // A new limit makes the query undefined until it loads: the last page stays up meanwhile.
  const last = useRef<Page | undefined>(undefined);
  if (result !== undefined) last.current = result;
  const page = result ?? last.current;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["section.reviewClaims"]()}</h1>

      {page === undefined ? (
        <LoadingView />
      ) : page.rows.length === 0 ? (
        <EmptyState title={m["review.emptyTitle"]()} body={m["missionClaim.reviewQueueEmpty"]()} />
      ) : (
        <>
          <ul
            aria-label={m["missionClaim.reviewQueue"]()}
            className="flex flex-col divide-y divide-border rounded-md border border-border"
          >
            {page.rows.map((row) => (
              <QueueRow key={row.claimId} row={row} />
            ))}
          </ul>
          {page.hasMore && (
            <div>
              <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
                {m["entry.showMore"]()}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function QueueRow({ row }: { row: Row }) {
  const { competitionId } = Route.useParams();
  return (
    <li className="flex flex-col gap-1 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/c/$competitionId/missions/$missionId/claims/$claimId"
          params={{ competitionId, missionId: row.missionId, claimId: row.claimId }}
          className="font-medium underline-offset-4 hover:underline"
        >
          {row.missionTitle}
        </Link>
        <span className="text-sm">{row.team.name}</span>
        <span className="ml-auto text-sm text-muted-foreground">
          {m["missionClaim.claimedAt"]({ date: formatRelative(row.createdAt, Date.now()) })}
        </span>
      </div>
      <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
        <span>{m["missionClaim.linkedCount"]({ count: row.linkedEntryCount })}</span>
        <span>{m["review.evidenceCount"]({ count: row.evidenceCount })}</span>
      </p>
    </li>
  );
}
