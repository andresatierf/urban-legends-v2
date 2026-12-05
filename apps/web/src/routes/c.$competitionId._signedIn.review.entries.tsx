import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRef, useState } from "react";
import { EmptyState, LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";

export const Route = createFileRoute("/c/$competitionId/_signedIn/review/entries")({
  component: ReviewQueue,
});

const PAGE = 20;

type Page = FunctionReturnType<typeof api.entries.reviewQueue>;
type Row = Page["rows"][number];

// The Competition's pending Entries, oldest recorded first, without the
// viewer's own Team (an Admin sees every one). Show more raises the limit of
// one live query, as the Entries list does.
function ReviewQueue() {
  const { competition } = useCompetitionScope();
  const [limit, setLimit] = useState(PAGE);
  const result = useQuery(api.entries.reviewQueue, { competitionId: competition._id, limit });
  // A new limit makes the query undefined until it loads: the last page stays up meanwhile.
  const last = useRef<Page | undefined>(undefined);
  if (result !== undefined) last.current = result;
  const page = result ?? last.current;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["section.reviewEntries"]()}</h1>
        <p className="text-sm text-muted-foreground">{m["competition.timesIn"]({ timezone: competition.timezone })}</p>
      </header>

      {page === undefined ? (
        <LoadingView />
      ) : page.rows.length === 0 ? (
        <EmptyState title={m["review.emptyTitle"]()} body={m["review.emptyBody"]()} />
      ) : (
        <>
          <ul
            aria-label={m["review.queueLabel"]()}
            className="flex flex-col divide-y divide-border rounded-md border border-border"
          >
            {page.rows.map((row) => (
              <QueueRow key={row.entryId} row={row} timeZone={competition.timezone} />
            ))}
          </ul>
          {page.hasMore && (
            <div>
              <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
                {m["entries.showMore"]()}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function QueueRow({ row, timeZone }: { row: Row; timeZone: string }) {
  const { competitionId } = Route.useParams();
  return (
    <li className="flex flex-col gap-1 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/c/$competitionId/entries/$entryId"
          params={{ competitionId, entryId: row.entryId }}
          className="font-medium underline-offset-4 hover:underline"
        >
          {row.tierLabel}
        </Link>
        <span className="text-sm">{row.team.name}</span>
        <time dateTime={new Date(row.occurredAt).toISOString()} className="ml-auto text-sm text-muted-foreground">
          {formatInstant(row.occurredAt, timeZone)}
        </time>
      </div>
      <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
        <span>{m["review.rosterSize"]({ count: row.rosterSize })}</span>
        <span>{m["review.evidenceCount"]({ count: row.evidenceCount })}</span>
      </p>
    </li>
  );
}
