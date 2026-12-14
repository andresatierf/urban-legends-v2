import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { PlayerOnly } from "~/components/entries/EntryParts";
import { ListRow, RowList, RowSection, rowTitleLink } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { ShowMore } from "~/components/ShowMore";
import { EmptyState, LoadingView } from "~/components/states";
import { Badge } from "~/components/ui/badge";
import { buttonVariants } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { entryTitle } from "~/lib/points";
import { useHeldPage } from "~/lib/heldPage";
import { useSession } from "~/lib/session";
import { statusBadge } from "~/lib/statusBadge";

export const Route = createFileRoute("/c/$competitionId/_signedIn/entries/")({
  component: () => (
    <PlayerOnly>
      <EntriesList />
    </PlayerOnly>
  ),
});

const PAGE = 20;
// The server's cap on one read (ENTRY_LIST_MAX): the open sections are read whole.
const OPEN_MAX = 100;

type Page = FunctionReturnType<typeof api.entries.listForTeam>;
type Row = Page["rows"][number];

const isDone = (row: Row) => row.status === "approved" || row.status === "rejected";
const newestFirst = (a: Row, b: Row) => b.occurredAt - a.occurredAt;

// The viewer's own Team's Entries, grouped by what they owe
// (docs/design/screens.md#lists-grouped-for-your-own-work-flat-with-filters-otherwise):
// Needs your part, Waiting for review, then Done, the only paged section. Show
// more raises the limit of one live query, as the Inbox does.
function EntriesList() {
  const { competition } = useCompetitionScope();
  const session = useSession();
  const competitionId = competition._id;
  const [limit, setLimit] = useState(PAGE);
  const read = (filter: "incomplete" | "pending") => ({ competitionId, filter, limit: OPEN_MAX });
  const incomplete = useQuery(api.entries.listForTeam, read("incomplete"));
  const pending = useQuery(api.entries.listForTeam, read("pending"));
  // Done is the newest-first page of every Entry, less the open ones above it.
  const all = useHeldPage(
    useQuery(api.entries.listForTeam, { competitionId, filter: "all", limit }),
    competitionId,
  );

  const record = competition.status === "active" && (
    <Link
      to="/c/$competitionId/entries/new"
      params={{ competitionId }}
      className={buttonVariants()}
    >
      {m["entry.record"]()}
    </Link>
  );
  const loaded = incomplete !== undefined && pending !== undefined && all !== undefined;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <PageHeader
        title={m["section.entries"]()}
        meta={m["competition.timesIn"]({ timezone: competition.timezone })}
        action={record}
      />
      {!loaded || session.state !== "signedIn" ? (
        <LoadingView />
      ) : (
        <Groups
          userId={session.viewer.user._id}
          open={[...incomplete.rows, ...pending.rows]}
          all={all}
          onShowMore={() => setLimit((current) => current + PAGE)}
        />
      )}
    </div>
  );
}

function Groups({
  userId,
  open,
  all,
  onShowMore,
}: {
  userId: Id<"users">;
  open: Row[];
  all: Page;
  onShowMore: () => void;
}) {
  const waitsOnViewer = (row: Row) =>
    row.status === "incomplete" &&
    row.roster.some((member) => member.userId === userId && !member.fulfilled);
  const needsYou = open.filter(waitsOnViewer).sort(newestFirst);
  const waiting = open.filter((row) => !waitsOnViewer(row)).sort(newestFirst);
  const done = all.rows.filter(isDone);

  if (open.length === 0 && done.length === 0 && !all.hasMore) {
    return <EmptyState sentence={m["entry.none"]()} />;
  }
  return (
    <>
      {needsYou.length > 0 && (
        <RowSection title={m["entry.group.needsYourPart"]()}>
          <EntryRows rows={needsYou} needsYou />
        </RowSection>
      )}
      {waiting.length > 0 && (
        <RowSection title={m["entry.group.waiting"]()}>
          <EntryRows rows={waiting} />
        </RowSection>
      )}
      {(done.length > 0 || all.hasMore) && (
        <RowSection title={m["entry.group.done"]()}>
          <ShowMore shown={done.length} hasMore={all.hasMore} onShowMore={onShowMore}>
            <EntryRows rows={done} />
          </ShowMore>
        </RowSection>
      )}
    </>
  );
}

function EntryRows({ rows, needsYou = false }: { rows: Row[]; needsYou?: boolean }) {
  const { competition } = useCompetitionScope();
  return (
    <RowList>
      {rows.map((row) => (
        <EntryRow key={row.entryId} row={row} timeZone={competition.timezone} needsYou={needsYou} />
      ))}
    </RowList>
  );
}

// One Entry: its face (points once approved, and Tier), when, and how many of its roster have confirmed while
// it is open; once Done, its status Badge and any rejection reason.
function EntryRow({ row, timeZone, needsYou }: { row: Row; timeZone: string; needsYou: boolean }) {
  const { competitionId } = Route.useParams();
  const when = formatInstant(row.occurredAt, timeZone);
  const detail = {
    to: "/c/$competitionId/entries/$entryId",
    params: { competitionId, entryId: row.entryId },
  } as const;
  const done = isDone(row);

  return (
    <ListRow
      title={
        <Link {...detail} className={rowTitleLink}>
          {entryTitle(row)}
        </Link>
      }
      status={done && <Badge {...statusBadge("entry", row.status)} />}
      meta={
        <>
          <time dateTime={new Date(row.occurredAt).toISOString()}>{when}</time>
          {!done && (
            <span className="tabular-nums">
              {m["entry.confirmedCount"]({
                fulfilled: row.roster.filter((member) => member.fulfilled).length,
                total: row.roster.length,
              })}
            </span>
          )}
          {row.rejectionReason !== undefined && (
            <span>{m["entry.rejectionReason"]({ reason: row.rejectionReason })}</span>
          )}
        </>
      }
      actions={
        needsYou ? (
          <Link
            {...detail}
            aria-label={m["entry.confirmMyPartIn"]({ entry: `${row.tierLabel}, ${when}` })}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {m["entry.confirmMyPart"]()}
          </Link>
        ) : undefined
      }
    />
  );
}
