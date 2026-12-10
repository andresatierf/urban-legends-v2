import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type AdjustmentIssues, adjustmentIssues, type RefusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useId, useState } from "react";
import { Field, input } from "~/components/CompetitionDetailsFields";
import { FieldError, SelectField, fieldControl } from "~/components/FormFields";
import { Refusal, useRefusal, useWrite } from "~/components/Refusal";
import { DialogActions } from "~/components/ui/dialog";
import { userName } from "~/components/UserIdentity";
import { refusalCode } from "~/lib/refusal";

// The two forms manage/ledger opens in a dialog: posting an Adjustment and
// reversing one. Each mounts only while its dialog is open, so it starts empty.

type FieldErrors = { amount: string | null; reason: string | null };

const FIELD_MESSAGE = {
  invalidAmount: () => m["error.invalidAmount"](),
  invalidReason: () => m["error.invalidReason"](),
};

function fieldErrors(issues: AdjustmentIssues): FieldErrors {
  return {
    amount: issues.amount === null ? null : FIELD_MESSAGE[issues.amount](),
    reason: issues.reason === null ? null : FIELD_MESSAGE[issues.reason](),
  };
}

// A server refusal that names a field lands on it; null for any other.
function refusedField(code: RefusalCode | undefined): FieldErrors | null {
  if (code === "invalidAmount") return { amount: m["error.invalidAmount"](), reason: null };
  if (code === "invalidReason") return { amount: null, reason: m["error.invalidReason"]() };
  return null;
}

type Target = FunctionReturnType<typeof api.ledger.adjustmentTargets>[number];

/**
 * The User picker's options: named Users by name, then Deleted Users, each
 * numbered so no two read the same.
 */
function targetOptions(targets: Target[]): { userId: Id<"users">; name: string }[] {
  const named = targets
    .filter((target) => !("deleted" in target.user))
    .map((target) => ({ userId: target.userId, name: userName(target.user) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const deleted = targets
    .filter((target) => "deleted" in target.user)
    .sort((a, b) => a.userId.localeCompare(b.userId))
    .map((target, index) => ({
      userId: target.userId,
      name: m["ledger.deletedUser"]({ index: index + 1 }),
    }));
  return [...named, ...deleted];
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
    <Field id={id} label={m["ledger.reason"]()}>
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
    </Field>
  );
}

// Amount and reason are checked here as the server checks them, and its own
// refusal of either lands on the field too; any other refusal (notOnTeam,
// competitionEnded, notFound) is an alert above the actions, and the dialog stays open.
export function PostForm({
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
  const { refused: serverRefused, refuse, clear } = useRefusal();
  const targets = useQuery(
    api.ledger.adjustmentTargets,
    teamId === undefined ? "skip" : { teamId },
  );
  const id = useId();

  const people = targetOptions(targets ?? []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const refused = fieldErrors(adjustmentIssues({ amount, reason }));
    setErrors(refused);
    if (teamId === undefined || refused.amount !== null || refused.reason !== null) return;

    setPending(true);
    clear();
    post({
      teamId,
      ...(userId !== undefined && { userId }),
      amount: Number(amount),
      reason: reason.trim(),
    })
      .then(onDone)
      .catch((error: unknown) => {
        const onField = refusedField(refusalCode(error));
        if (onField !== null) setErrors(onField);
        else refuse(error);
      })
      .finally(() => setPending(false));
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <SelectField
        id={`${id}-team`}
        label={m["ledger.postTeam"]()}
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
      <Field id={`${id}-amount`} label={m["ledger.amount"]()}>
        <input
          id={`${id}-amount`}
          inputMode="numeric"
          value={amount}
          aria-invalid={errors.amount !== null}
          aria-describedby={`${id}-amount-hint${errors.amount === null ? "" : ` ${id}-amount-error`}`}
          onChange={(event) => setAmount(event.target.value)}
          className={fieldControl}
        />
        <p id={`${id}-amount-hint`} className="text-body text-muted-foreground">
          {m["ledger.amountHint"]()}
        </p>
        <FieldError id={`${id}-amount-error`} error={errors.amount} />
      </Field>
      <ReasonField id={`${id}-reason`} value={reason} onChange={setReason} error={errors.reason} />
      <Refusal refused={serverRefused} />
      <DialogActions submit={m["ledger.post"]()} pending={pending} />
    </form>
  );
}

// A blank or over-long reason is refused on the field. Any other refusal (the
// row already reversed, the Competition ended, a dropped connection) is an
// alert above the actions, and the dialog stays open with the typed reason.
export function ReverseForm({ ledgerId, onDone }: { ledgerId: Id<"ledger">; onDone: () => void }) {
  const reverse = useMutation(api.ledger.reverseAdjustment);
  const [reason, setReason] = useState("");
  const { pending, issue, setIssue, check, refused, run } = useWrite();
  const id = useId();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!check(fieldErrors(adjustmentIssues({ reason })).reason)) return;
    run(() => reverse({ ledgerId, reason: reason.trim() }), {
      done: onDone,
      onField: (caught) => {
        const onField = refusedField(refusalCode(caught));
        if (onField !== null) setIssue(onField.reason);
        return onField !== null;
      },
    });
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <ReasonField id={`${id}-reason`} value={reason} onChange={setReason} error={issue} />
      <Refusal refused={refused} />
      <DialogActions submit={m["ledger.reverse"]()} pending={pending} />
    </form>
  );
}
