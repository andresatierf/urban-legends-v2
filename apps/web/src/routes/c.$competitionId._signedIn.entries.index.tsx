import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { FulfilledMark, OccurredAt, PlayerOnly } from "~/components/entries/EntryParts";
import { useHeldPage } from "~/lib/heldPage";
import { ShowMore } from "~/components/ShowMore";
import { EmptyState, LoadingView } from "~/components/states";
import { Button, buttonVariants } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";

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
  const page = useHeldPage(
    useQuery(api.entries.listForTeam, { competitionId: competition._id, filter, limit }),
    competition._id,
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-heading font-semibold tracking-tight">{m["section.entries"]()}</h1>
          <p className="text-body text-muted-foreground">
            {m["competition.timesIn"]({ timezone: competition.timezone })}
          </p>
        </div>
        {competition.status === "active" && (
          <Link
            to="/c/$competitionId/entries/new"
            params={{ competitionId: competition._id }}
            className={buttonVariants()}
          >
            {m["entry.record"]()}
          </Link>
        )}
      </header>

      <div role="group" aria-label={m["entry.filter"]()} className="flex flex-wrap gap-2">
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
            {m[`entry.filter.${option}`]()}
          </Button>
        ))}
      </div>

      {page === undefined ? (
        <LoadingView />
      ) : page.rows.length === 0 ? (
        filter === "all" ? (
          <EmptyState title={m["entry.emptyTitle"]()} body={m["entry.emptyBody"]()} />
        ) : (
          <p className="text-muted-foreground">{m["entry.emptyFiltered"]()}</p>
        )
      ) : (
        <ShowMore
          shown={page.rows.length}
          hasMore={page.hasMore}
          onShowMore={() => setLimit((l) => l + PAGE)}
        >
          <ul
            aria-label={m["entry.title"]()}
            className="flex flex-col divide-y divide-border rounded-sm border border-border"
          >
            {page.rows.map((row) => (
              <EntryRow key={row.entryId} row={row} timeZone={competition.timezone} />
            ))}
          </ul>
        </ShowMore>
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
          className="font-semibold underline-offset-4 hover:underline"
        >
          {row.tierLabel}
        </Link>
        {/* listForTeam leaves deleted Entries out; the type still names the status. */}
        {row.status !== "deleted" && <Badge {...statusBadge("entry", row.status)} />}
        <OccurredAt at={row.occurredAt} timeZone={timeZone} />
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-body">
        {row.roster.map((member) => (
          <li key={member.userId} className="inline-flex items-center gap-2">
            <UserIdentity user={member.user} />
            <FulfilledMark fulfilled={member.fulfilled} />
          </li>
        ))}
      </ul>
      {row.rejectionReason !== undefined && (
        <p className="text-body text-destructive">
          {m["entry.rejectionReason"]({ reason: row.rejectionReason })}
        </p>
      )}
    </li>
  );
}
