import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useId, useState } from "react";
import { SelectField } from "~/components/FormFields";
import { PostForm, ReverseForm } from "~/components/ledger/AdjustmentForms";
import {
  LEDGER_PAGE,
  LEDGER_SOURCES,
  LedgerList,
  LedgerRow,
  type SourceKind,
  useLastPage,
} from "~/components/ledger/Ledger";
import { LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { FormDialog } from "~/components/ui/dialog";
import { useCompetitionScope } from "~/lib/competitionScope";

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
  const [teamId, setTeamId] = useState<Id<"teams"> | undefined>(undefined);
  const [sourceKind, setSourceKind] = useState<SourceKind | undefined>(undefined);
  const [limit, setLimit] = useState(LEDGER_PAGE);
  const [posting, setPosting] = useState(false);
  const [reversing, setReversing] = useState<Row | null>(null);
  const teams = useQuery(api.teams.listForViewer, { competitionId });
  const page = useLastPage(
    useQuery(api.ledger.listForCompetition, {
      competitionId,
      limit,
      ...(teamId !== undefined && { teamId }),
      ...(sourceKind !== undefined && { sourceKind }),
    }),
    `${teamId ?? ""}:${sourceKind ?? ""}`,
  );
  const filterId = useId();

  if (teams === undefined) return <LoadingView />;
  const allTeams = [...teams.teams, ...(teams.deleted ?? [])];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["section.ledger"]()}</h1>
        {!ended && teams.teams.length > 0 && <Button onClick={() => setPosting(true)}>{m["ledger.post"]()}</Button>}
      </div>
      {ended && <p className="rounded-lg bg-muted px-4 py-3 text-sm">{m["ledger.ended"]()}</p>}
      <div className="flex flex-wrap items-end gap-3">
        <SelectField
          id={`${filterId}-team`}
          label={m["ledger.filterTeam"]()}
          value={teamId ?? ""}
          onChange={(value) => {
            setTeamId(allTeams.find((team) => team.teamId === value)?.teamId);
            setLimit(LEDGER_PAGE);
          }}
        >
          <option value="">{m["ledger.allTeams"]()}</option>
          {allTeams.map((team) => (
            <option key={team.teamId} value={team.teamId}>
              {team.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          id={`${filterId}-source`}
          label={m["ledger.filterSource"]()}
          value={sourceKind ?? ""}
          onChange={(value) => {
            setSourceKind(LEDGER_SOURCES.find(([kind]) => kind === value)?.[0]);
            setLimit(LEDGER_PAGE);
          }}
        >
          <option value="">{m["ledger.allSources"]()}</option>
          {LEDGER_SOURCES.map(([kind, name]) => (
            <option key={kind} value={kind}>
              {name()}
            </option>
          ))}
        </SelectField>
        {teamId !== undefined && <TeamTotal teamId={teamId} />}
      </div>
      {page === undefined ? (
        <LoadingView />
      ) : (
        <LedgerList
          page={page}
          onShowMore={() => setLimit((current) => current + LEDGER_PAGE)}
          renderRow={(row) => (
            <LedgerRow key={row.ledgerId} row={row} team={row.team.name} timeZone={competition.timezone}>
              {!ended && row.sourceKind === "adjustment" && !row.reversal && !row.reversed && (
                <Button variant="outline" size="sm" onClick={() => setReversing(row)}>
                  {m["ledger.reverse"]()}
                </Button>
              )}
            </LedgerRow>
          )}
        />
      )}
      <FormDialog open={posting} onOpenChange={(next) => !next && setPosting(false)} title={m["ledger.post"]()}>
        <PostForm
          teams={teams.teams}
          initialTeamId={teams.teams.find((team) => team.teamId === teamId)?.teamId ?? teams.teams[0]?.teamId}
          onDone={() => setPosting(false)}
        />
      </FormDialog>
      <FormDialog
        open={reversing !== null}
        onOpenChange={(next) => !next && setReversing(null)}
        title={m["ledger.reverseTitle"]()}
        description={m["ledger.reverseBody"]()}
      >
        {reversing !== null && <ReverseForm ledgerId={reversing.ledgerId} onDone={() => setReversing(null)} />}
      </FormDialog>
    </div>
  );
}

// The filtered Team's total, live from the Standings aggregate.
function TeamTotal({ teamId }: { teamId: Id<"teams"> }) {
  const points = useQuery(api.standings.forTeam, { teamId });
  if (points === undefined) return null;
  return <p className="pb-2 text-sm font-medium tabular-nums">{m["standings.points"]({ count: points.total })}</p>;
}
