import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type ComponentProps, useState } from "react";
import { PostForm, ReverseForm } from "~/components/ledger/AdjustmentForms";
import {
  LEDGER_PAGE,
  LEDGER_SOURCES,
  LedgerList,
  LedgerRow,
  type SourceKind,
} from "~/components/ledger/Ledger";
import { LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { FormDialog } from "~/components/ui/dialog";
import { Field } from "~/components/ui/field";
import { Select } from "~/components/ui/select";
import { useCompetitionScope } from "~/lib/competitionScope";
import { useHeldPage } from "~/lib/heldPage";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/ledger")({
  component: ManageLedger,
});

type Row = FunctionReturnType<typeof api.ledger.listForCompetition>["rows"][number];

// The whole Ledger of the Competition, newest first, with Team and source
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
  const [reversing, setReversing] = useState<Row | null>(null);
  const teams = useQuery(api.teams.listForViewer, { competitionId });
  const page = useFilteredLedger(competitionId, filters, limit);

  if (teams === undefined) return <LoadingView />;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-heading font-semibold tracking-tight">{m["section.ledger"]()}</h1>
        {!ended && teams.teams.length > 0 && (
          <Button onClick={() => setPosting(true)}>{m["ledger.post"]()}</Button>
        )}
      </div>
      {ended && <p className="rounded-lg bg-muted px-4 py-3 text-body">{m["ledger.ended"]()}</p>}
      <LedgerFilters
        teams={[...teams.teams, ...(teams.deleted ?? [])]}
        filters={filters}
        onChange={(next) => {
          setFilters(next);
          setLimit(LEDGER_PAGE);
        }}
      />
      {page === undefined ? (
        <LoadingView />
      ) : (
        <LedgerList
          page={page}
          onShowMore={() => setLimit((current) => current + LEDGER_PAGE)}
          renderRow={(row) => (
            <LedgerRow
              key={row.ledgerId}
              row={row}
              team={row.team.name}
              timeZone={competition.timezone}
            >
              {!ended && reversible(row) && (
                <Button variant="outline" size="sm" onClick={() => setReversing(row)}>
                  {m["ledger.reverse"]()}
                </Button>
              )}
            </LedgerRow>
          )}
        />
      )}
      <PostDialog
        open={posting}
        teams={teams.teams}
        filteredTeamId={filters.teamId}
        onClose={() => setPosting(false)}
      />
      <ReverseDialog row={reversing} onClose={() => setReversing(null)} />
    </div>
  );
}

type Filters = { teamId?: Id<"teams"> | undefined; sourceKind?: SourceKind | undefined };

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
    <FormDialog open={open} onOpenChange={(next) => !next && onClose()} title={m["ledger.post"]()}>
      <PostForm
        teams={teams}
        initialTeamId={
          teams.find((team) => team.teamId === filteredTeamId)?.teamId ?? teams[0]?.teamId
        }
        onDone={onClose}
      />
    </FormDialog>
  );
}

function ReverseDialog({ row, onClose }: { row: Row | null; onClose: () => void }) {
  return (
    <FormDialog
      open={row !== null}
      onOpenChange={(next) => !next && onClose()}
      title={m["ledger.reverseTitle"]()}
      description={m["ledger.reverseBody"]()}
    >
      {row !== null && <ReverseForm ledgerId={row.ledgerId} onDone={onClose} />}
    </FormDialog>
  );
}

// Only a live Adjustment is reversed here: not a reversal, nor one already reversed.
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
              sourceKind: LEDGER_SOURCES.find(([kind]) => kind === value)?.[0],
            })
          }
          options={[
            { value: ALL, label: m["ledger.allSources"]() },
            ...LEDGER_SOURCES.map(([kind, name]) => ({ value: kind, label: name() })),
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
