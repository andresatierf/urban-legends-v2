import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRef, useState } from "react";
import { EntryStatusBadge, FulfilledMark, PlayerOnly } from "~/components/entries/EntryParts";
import { EmptyState, LoadingView } from "~/components/states";
import { Button, buttonVariants } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";

export const Route = createFileRoute("/c/$competitionId/_signedIn/entries/")({
  component: () => (
    <PlayerOnly>
      <EntriesList />
    </PlayerOnly>
  ),
});

const PAGE = 20;
const FILTERS = ["all", "needsMe", "incomplete", "pending", "approved", "rejected"] as const;
type Filter = (typeof FILTERS)[number];

type Page = FunctionReturnType<typeof api.entries.listForTeam>;
type Row = Page["rows"][number];

// The viewer's own Team's Entries, newest first. Show more raises the limit of
// one live query, as the inbox does; a new filter starts again from one page.
function EntriesList() {
  const { competition } = useCompetitionScope();
  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(PAGE);
  const result = useQuery(api.entries.listForTeam, { competitionId: competition._id, filter, limit });
  // New args make the query undefined until they load: the last page stays up meanwhile.
  const last = useRef<Page | undefined>(undefined);
  if (result !== undefined) last.current = result;
  const page = result ?? last.current;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["section.entries"]()}</h1>
          <p className="text-sm text-muted-foreground">{m["competition.timesIn"]({ timezone: competition.timezone })}</p>
        </div>
        {competition.status === "active" && (
          <Link
            to="/c/$competitionId/entries/new"
            params={{ competitionId: competition._id }}
            className={buttonVariants({ size: "lg" })}
          >
            {m["entries.recordEntry"]()}
          </Link>
        )}
      </header>

      <div role="group" aria-label={m["entries.filter"]()} className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <Button
            key={option}
            size="sm"
            variant={option === filter ? "default" : "outline"}
            aria-pressed={option === filter}
            onClick={() => {
              setFilter(option);
              setLimit(PAGE);
            }}
          >
            {m[`entries.filter.${option}`]()}
          </Button>
        ))}
      </div>

      {page === undefined ? (
        <LoadingView />
      ) : page.rows.length === 0 ? (
        filter === "all" ? (
          <EmptyState title={m["entries.emptyTitle"]()} body={m["entries.emptyBody"]()} />
        ) : (
          <p className="text-muted-foreground">{m["entries.emptyFiltered"]()}</p>
        )
      ) : (
        <>
          <ul aria-label={m["entries.title"]()} className="flex flex-col divide-y divide-border rounded-md border border-border">
            {page.rows.map((row) => (
              <EntryRow key={row.entryId} row={row} timeZone={competition.timezone} />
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

function EntryRow({ row, timeZone }: { row: Row; timeZone: string }) {
  const { competitionId } = Route.useParams();
  return (
    <li aria-label={row.tierLabel} className="flex flex-col gap-2 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/c/$competitionId/entries/$entryId"
          params={{ competitionId, entryId: row.entryId }}
          className="font-medium underline-offset-4 hover:underline"
        >
          {row.tierLabel}
        </Link>
        {/* listForTeam leaves deleted Entries out; the type still names the status. */}
        {row.status !== "deleted" && <EntryStatusBadge status={row.status} />}
        <time dateTime={new Date(row.occurredAt).toISOString()} className="ml-auto text-sm text-muted-foreground">
          {formatInstant(row.occurredAt, timeZone)}
        </time>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {row.roster.map((member) => (
          <li key={member.userId} className="inline-flex items-center gap-2">
            <UserIdentity user={member.user} />
            <FulfilledMark fulfilled={member.fulfilled} />
          </li>
        ))}
      </ul>
      {row.rejectionReason !== undefined && (
        <p className="text-sm text-destructive">{m["entries.rejectionReason"]({ reason: row.rejectionReason })}</p>
      )}
    </li>
  );
}
