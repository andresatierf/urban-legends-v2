import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { useHeldPage } from "~/lib/heldPage";
import { ShowMore } from "~/components/ShowMore";
import { EmptyState, LoadingView } from "~/components/states";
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
  const page = useHeldPage(
    useQuery(api.missionClaims.reviewQueue, { competitionId: competition._id, limit }),
    competition._id,
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="text-heading font-semibold tracking-tight">{m["section.reviewClaims"]()}</h1>

      {page === undefined ? (
        <LoadingView />
      ) : page.rows.length === 0 ? (
        <EmptyState title={m["review.emptyTitle"]()} body={m["missionClaim.reviewQueueEmpty"]()} />
      ) : (
        <ShowMore
          shown={page.rows.length}
          hasMore={page.hasMore}
          onShowMore={() => setLimit((l) => l + PAGE)}
        >
          <ul
            aria-label={m["missionClaim.reviewQueue"]()}
            className="flex flex-col divide-y divide-border rounded-sm border border-border"
          >
            {page.rows.map((row) => (
              <QueueRow key={row.claimId} row={row} />
            ))}
          </ul>
        </ShowMore>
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
          className="font-semibold underline-offset-4 hover:underline"
        >
          {row.missionTitle}
        </Link>
        <span className="text-body">{row.team.name}</span>
        <span className="ml-auto text-body text-muted-foreground">
          {m["missionClaim.claimedAt"]({ date: formatRelative(row.createdAt, Date.now()) })}
        </span>
      </div>
      <p className="flex flex-wrap gap-x-4 text-body text-muted-foreground">
        <span>{m["missionClaim.linkedCount"]({ count: row.linkedEntryCount })}</span>
        <span>{m["review.evidenceCount"]({ count: row.evidenceCount })}</span>
      </p>
    </li>
  );
}
