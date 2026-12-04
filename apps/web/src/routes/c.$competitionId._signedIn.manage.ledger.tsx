import { Dialog } from "@base-ui/react/dialog";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { ADJUSTMENT_AMOUNT_MAX, ADJUSTMENT_REASON_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, type ReactNode, useId, useState } from "react";
import { input } from "~/components/CompetitionDetailsFields";
import { LEDGER_PAGE, LedgerList, LedgerRow, useLastPage } from "~/components/ledger/Ledger";
import { LoadingView } from "~/components/states";
import { Button, buttonVariants } from "~/components/ui/button";
import { userName } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { refusalCode, toastRefusal } from "~/lib/refusal";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/ledger")({
  component: ManageLedger,
});

type Row = FunctionReturnType<typeof api.ledger.listForCompetition>["rows"][number];
type SourceKind = Row["sourceKind"];

const SOURCES: [SourceKind, () => string][] = [
  ["entry", m["ledger.source.entry"]],
  ["missionClaim", m["ledger.source.missionClaim"]],
  ["adjustment", m["ledger.source.adjustment"]],
];

const field = `${input} h-9`;

/** Why `raw` is refused as an Adjustment amount, as postAdjustment checks it; null when it passes. */
function adjustmentAmountIssue(raw: string): string | null {
  const amount = raw.trim() === "" ? Number.NaN : Number(raw);
  const valid = Number.isInteger(amount) && amount !== 0 && Math.abs(amount) <= ADJUSTMENT_AMOUNT_MAX;
  return valid ? null : m["error.invalidAmount"]();
}

/** Why `raw` is refused as an Adjustment or Reversal reason, checked trimmed; null when it passes. */
function adjustmentReasonIssue(raw: string): string | null {
  const reason = raw.trim();
  return reason === "" || reason.length > ADJUSTMENT_REASON_MAX ? m["error.invalidReason"]() : null;
}

// The whole Ledger of the Competition, newest first, with Team and source
// filters and Show more raising the limit of one reactive query. Until the
// Competition ends, a manager posts Adjustments and reverses the live,
// unreversed ones; Entry and Mission rows are undone only by rejecting their
// source. Every write lands in the live queries, so the page never navigates.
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
  );
  const filterId = useId();

  if (teams === undefined || page === undefined) return <LoadingView />;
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
            setSourceKind(SOURCES.find(([kind]) => kind === value)?.[0]);
            setLimit(LEDGER_PAGE);
          }}
        >
          <option value="">{m["ledger.allSources"]()}</option>
          {SOURCES.map(([kind, name]) => (
            <option key={kind} value={kind}>
              {name()}
            </option>
          ))}
        </SelectField>
        {teamId !== undefined && <TeamTotal teamId={teamId} />}
      </div>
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
      <FormDialog open={posting} title={m["ledger.post"]()} onClose={() => setPosting(false)}>
        <PostForm
          teams={teams.teams}
          initialTeamId={teams.teams.find((team) => team.teamId === teamId)?.teamId ?? teams.teams[0]?.teamId}
          onDone={() => setPosting(false)}
        />
      </FormDialog>
      <FormDialog
        open={reversing !== null}
        title={m["ledger.reverseTitle"]()}
        description={m["ledger.reverseBody"]()}
        onClose={() => setReversing(null)}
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

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className={field}>
        {children}
      </select>
    </div>
  );
}

function FormDialog({
  open,
  title,
  description,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-md max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-lg ring-1 ring-foreground/10 outline-none">
          <Dialog.Title className="font-heading text-lg font-semibold">{title}</Dialog.Title>
          {description !== undefined && (
            <Dialog.Description className="text-sm text-muted-foreground">{description}</Dialog.Description>
          )}
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FieldError({ id, error }: { id: string; error: string | null }) {
  if (error === null) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {error}
    </p>
  );
}

function ReasonField({
  id,
  value,
  onChange,
  error,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  error: string | null;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {m["ledger.reason"]()}
      </label>
      <textarea
        id={id}
        value={value}
        rows={3}
        aria-invalid={error !== null}
        aria-describedby={error === null ? undefined : `${id}-error`}
        onChange={(event) => onChange(event.target.value)}
        className={`${input} max-w-none py-2`}
      />
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

function FormButtons({ submit, pending }: { submit: string; pending: boolean }) {
  return (
    <div className="flex justify-end gap-2">
      <Dialog.Close type="button" className={buttonVariants({ variant: "outline" })}>
        {m["common.cancel"]()}
      </Dialog.Close>
      <Button type="submit" disabled={pending}>
        {submit}
      </Button>
    </div>
  );
}

type FieldErrors = { amount: string | null; reason: string | null };

// Mounted only while the dialog is open. Amount and reason are checked here as
// the server checks them, and its own refusal of either lands on the field too;
// any other refusal (notOnTeam, competitionEnded, notFound) is a toast, and the
// dialog stays open.
function PostForm({
  teams,
  initialTeamId,
  onDone,
}: {
  teams: { teamId: Id<"teams">; name: string }[];
  initialTeamId: Id<"teams"> | undefined;
  onDone: () => void;
}) {
  const post = useMutation(api.ledger.postAdjustment);
  const [teamId, setTeamId] = useState(initialTeamId);
  const [userId, setUserId] = useState<Id<"users"> | undefined>(undefined);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({ amount: null, reason: null });
  const [pending, setPending] = useState(false);
  const targets = useQuery(api.ledger.adjustmentTargets, teamId === undefined ? "skip" : { teamId });
  const id = useId();

  const people = (targets ?? [])
    .map((target) => ({ userId: target.userId, name: userName(target.user) }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const refused = { amount: adjustmentAmountIssue(amount), reason: adjustmentReasonIssue(reason) };
    setErrors(refused);
    if (teamId === undefined || refused.amount !== null || refused.reason !== null) return;

    setPending(true);
    post({ teamId, ...(userId !== undefined && { userId }), amount: Number(amount), reason: reason.trim() })
      .then(onDone)
      .catch((error: unknown) => {
        const code = refusalCode(error);
        if (code === "invalidAmount") setErrors({ amount: m["error.invalidAmount"](), reason: null });
        else if (code === "invalidReason") setErrors({ amount: null, reason: m["error.invalidReason"]() });
        else toastRefusal(error);
      })
      .finally(() => setPending(false));
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <SelectField
        id={`${id}-team`}
        label={m["ledger.filterTeam"]()}
        value={teamId ?? ""}
        onChange={(value) => {
          setTeamId(teams.find((team) => team.teamId === value)?.teamId);
          // Another Team's people are not this one's.
          setUserId(undefined);
        }}
      >
        {teams.map((team) => (
          <option key={team.teamId} value={team.teamId}>
            {team.name}
          </option>
        ))}
      </SelectField>
      <SelectField
        id={`${id}-user`}
        label={m["ledger.user"]()}
        value={userId ?? ""}
        onChange={(value) => setUserId(people.find((person) => person.userId === value)?.userId)}
      >
        <option value="">{m["ledger.wholeTeam"]()}</option>
        {people.map((person) => (
          <option key={person.userId} value={person.userId}>
            {person.name}
          </option>
        ))}
      </SelectField>
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-amount`} className="text-sm font-medium">
          {m["ledger.amount"]()}
        </label>
        <input
          id={`${id}-amount`}
          inputMode="numeric"
          value={amount}
          aria-invalid={errors.amount !== null}
          aria-describedby={`${id}-amount-hint${errors.amount === null ? "" : ` ${id}-amount-error`}`}
          onChange={(event) => setAmount(event.target.value)}
          className={field}
        />
        <p id={`${id}-amount-hint`} className="text-sm text-muted-foreground">
          {m["ledger.amountHint"]()}
        </p>
        <FieldError id={`${id}-amount-error`} error={errors.amount} />
      </div>
      <ReasonField id={`${id}-reason`} value={reason} onChange={setReason} error={errors.reason} />
      <FormButtons submit={m["ledger.post"]()} pending={pending} />
    </form>
  );
}

// Mounted only while the dialog is open. A blank or over-long reason is refused
// on the field; any other refusal (alreadyReversed from a stale dialog,
// competitionEnded) is a toast, and the dialog closes on the live rows.
function ReverseForm({ ledgerId, onDone }: { ledgerId: Id<"ledger">; onDone: () => void }) {
  const reverse = useMutation(api.ledger.reverseAdjustment);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const id = useId();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const refused = adjustmentReasonIssue(reason);
    setError(refused);
    if (refused !== null) return;

    setPending(true);
    reverse({ ledgerId, reason: reason.trim() })
      .then(onDone)
      .catch((caught: unknown) => {
        if (refusalCode(caught) === "invalidReason") {
          setError(m["error.invalidReason"]());
          return;
        }
        toastRefusal(caught);
        onDone();
      })
      .finally(() => setPending(false));
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <ReasonField id={`${id}-reason`} value={reason} onChange={setReason} error={error} />
      <FormButtons submit={m["ledger.reverse"]()} pending={pending} />
    </form>
  );
}
