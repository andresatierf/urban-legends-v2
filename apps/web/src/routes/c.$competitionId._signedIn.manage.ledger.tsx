import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Plus } from "lucide-react";
import type { FunctionArgs, FunctionReturnType } from "convex/server";
import { type ComponentProps, useState } from "react";
import { PostForm, ReverseForm } from "~/components/ledger/AdjustmentForms";
import { LEDGER_PAGE, LedgerList, LedgerRow } from "~/components/ledger/Ledger";
import { PageHeader } from "~/components/PageHeader";
import { LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { Dialog } from "~/components/ui/dialog";
import { Field } from "~/components/ui/field";
import { Select } from "~/components/ui/select";
import { useCompetitionScope } from "~/lib/competitionScope";
import { useHeldPage } from "~/lib/heldPage";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/ledger")({
  component: ManageLedger,
});

type Row = FunctionReturnType<typeof api.ledger.listForCompetition>["rows"][number];
type SourceFilter = NonNullable<FunctionArgs<typeof api.ledger.listForCompetition>["sourceKind"]>;

/** The Source filter's choices after All, each with its name. */
const SOURCES: readonly (readonly [SourceFilter, () => string])[] = [
  ["entry", m["ledger.sourceEntries"]],
  ["missionClaim", m["ledger.sourceMissions"]],
  ["adjustment", m["ledger.sourceAdjustments"]],
  ["reversal", m["ledger.sourceReversals"]],
];

// docs/design/screens.md#ledger-grouped-by-day-with-filters: the whole Ledger
// of the Competition, newest first under day headings, with Team and Source
// filters and Show more raising the limit of one reactive query. A new filter
// shows Loading under the filters until its own rows land, never the last
// filter's. Until the Competition ends, a manager posts Adjustments and
// reverses the live, unreversed ones; Entry and Mission rows are undone only
// by rejecting their source. Every write lands in the live queries, so the
// page never navigates.
function ManageLedger() {
  const { competition } = useCompetitionScope();
  const competitionId = competition._id;
  const ended = competition.status === "ended";
  const [filters, setFilters] = useState<Filters>({});
  const [limit, setLimit] = useState(LEDGER_PAGE);
  const [posting, setPosting] = useState(false);
  const teams = useQuery(api.teams.listForViewer, { competitionId });
  const canPost = !ended && teams !== undefined && teams.teams.length > 0;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <PageHeader
        title={m["section.ledger"]()}
        meta={ended ? m["ledger.ended"]() : undefined}
        action={
          canPost && (
            <Button onClick={() => setPosting(true)}>
              <Plus aria-hidden />
              {m["ledger.post"]()}
            </Button>
          )
        }
      />
      {teams === undefined ? (
        <LoadingView />
      ) : (
        <>
          <LedgerFilters
            teams={[...teams.teams, ...(teams.deleted ?? [])]}
            filters={filters}
            onChange={(next) => {
              setFilters(next);
              setLimit(LEDGER_PAGE);
            }}
          />
          <FilteredLedger
            filters={filters}
            limit={limit}
            onShowMore={() => setLimit((current) => current + LEDGER_PAGE)}
          />
        </>
      )}
      <PostDialog
        open={posting}
        teams={teams?.teams ?? []}
        filteredTeamId={filters.teamId}
        onClose={() => setPosting(false)}
      />
    </div>
  );
}

// The rows under the filters, grouped by day, each live, unreversed
// Adjustment with Reverse until the Competition ends.
function FilteredLedger({
  filters,
  limit,
  onShowMore,
}: {
  filters: Filters;
  limit: number;
  onShowMore: () => void;
}) {
  const { competition } = useCompetitionScope();
  const ended = competition.status === "ended";
  const [reversing, setReversing] = useState<Row | null>(null);
  const page = useFilteredLedger(competition._id, filters, limit);
  if (page === undefined) return <LoadingView />;
  const filtered = filters.teamId !== undefined || filters.sourceKind !== undefined;
  return (
    <>
      <LedgerList
        page={page}
        headingLevel={2}
        {...(filtered && {
          empty: { title: m["ledger.noMatchTitle"](), body: m["ledger.noMatchBody"]() },
        })}
        onShowMore={onShowMore}
        renderRow={(row) => (
          <LedgerRow
            key={row.ledgerId}
            row={row}
            team={row.team.name}
            timeZone={competition.timezone}
            onReverse={!ended && reversible(row) ? () => setReversing(row) : undefined}
          />
        )}
      />
      <ReverseDialog row={reversing} onClose={() => setReversing(null)} />
    </>
  );
}

type Filters = { teamId?: Id<"teams"> | undefined; sourceKind?: SourceFilter | undefined };

// The rows under the filters, keeping the last filter's page off screen until
// the new one's lands.
function useFilteredLedger(
  competitionId: Id<"competitions">,
  { teamId, sourceKind }: Filters,
  limit: number,
) {
  return useHeldPage(
    useQuery(api.ledger.listForCompetition, {
      competitionId,
      limit,
      ...(teamId !== undefined && { teamId }),
      ...(sourceKind !== undefined && { sourceKind }),
    }),
    `${teamId ?? ""}:${sourceKind ?? ""}`,
  );
}

// Posting starts on the filtered Team when it is live, else the first one.
function PostDialog({
  open,
  teams,
  filteredTeamId,
  onClose,
}: {
  open: boolean;
  teams: ComponentProps<typeof PostForm>["teams"];
  filteredTeamId: Id<"teams"> | undefined;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()} title={m["ledger.post"]()}>
      <PostForm
        teams={teams}
        initialTeamId={
          teams.find((team) => team.teamId === filteredTeamId)?.teamId ?? teams[0]?.teamId
        }
        onDone={onClose}
      />
    </Dialog>
  );
}

function ReverseDialog({ row, onClose }: { row: Row | null; onClose: () => void }) {
  return (
    <Dialog
      open={row !== null}
      onOpenChange={(next) => !next && onClose()}
      title={m["ledger.reverseTitle"]()}
      description={m["ledger.reverseBody"]()}
    >
      {row !== null && <ReverseForm ledgerId={row.ledgerId} onDone={onClose} />}
    </Dialog>
  );
}

// Only a live Adjustment is reversed here, a negative one included: not a
// Reversal, nor one already reversed.
function reversible(row: Row) {
  return row.sourceKind === "adjustment" && !row.reversal && !row.reversed;
}

/** A filter's value for no filter. */
const ALL = "all";

// The Team and source filters, deleted Teams included, and the filtered Team's total.
function LedgerFilters({
  teams,
  filters,
  onChange,
}: {
  teams: { teamId: Id<"teams">; name: string }[];
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  const { teamId, sourceKind } = filters;
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Field label={m["ledger.filterTeam"]()} className="w-56">
        <Select
          value={teamId ?? ALL}
          onValueChange={(value) =>
            onChange({ ...filters, teamId: teams.find((team) => team.teamId === value)?.teamId })
          }
          options={[
            { value: ALL, label: m["ledger.allTeams"]() },
            ...teams.map((team) => ({ value: team.teamId, label: team.name })),
          ]}
        />
      </Field>
      <Field label={m["ledger.filterSource"]()} className="w-56">
        <Select
          value={sourceKind ?? ALL}
          onValueChange={(value) =>
            onChange({
              ...filters,
              sourceKind: SOURCES.find(([kind]) => kind === value)?.[0],
            })
          }
          options={[
            { value: ALL, label: m["ledger.allSources"]() },
            ...SOURCES.map(([kind, name]) => ({ value: kind, label: name() })),
          ]}
        />
      </Field>
      {teamId !== undefined && <TeamTotal teamId={teamId} />}
    </div>
  );
}

// The filtered Team's total, live from the Standings aggregate.
function TeamTotal({ teamId }: { teamId: Id<"teams"> }) {
  const points = useQuery(api.standings.forTeam, { teamId });
  if (points === undefined) return null;
  return (
    <p className="pb-2 text-body font-semibold tabular-nums">
      {m["standings.points"]({ count: points.total })}
    </p>
  );
}
