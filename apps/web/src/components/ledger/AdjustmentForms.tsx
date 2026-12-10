import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type AdjustmentIssues, adjustmentIssues, type RefusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useState } from "react";
import { ReasonField } from "~/components/ReasonField";
import { DialogActions } from "~/components/ui/dialog";
import { Field } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Select } from "~/components/ui/select";
import { userName } from "~/components/UserIdentity";
import { useFieldRefusal, useInvalidFocus } from "~/lib/invalidFocus";
import { refusalCode, toastRefusal } from "~/lib/refusal";

// The two forms manage/ledger opens in a dialog: posting an Adjustment and
// reversing one. Each mounts only while its dialog is open, so it starts empty.

type FieldErrors = { amount: string | null; reason: string | null };

/** The User picker's value for the whole Team rather than one member. */
const WHOLE_TEAM = "team";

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
type Person = { userId: Id<"users">; name: string };

// The chosen person stays listed even when struck meanwhile: Base UI would
// otherwise drop the choice to Whole team, and refusing it is the server's call.
function withChosen(people: Person[], chosen: Person | undefined): Person[] {
  if (chosen === undefined || people.some((person) => person.userId === chosen.userId)) {
    return people;
  }
  return [...people, chosen];
}

function targetOptions(targets: Target[]): Person[] {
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

// Amount and reason are checked here as the server checks them, and its own
// refusal of either lands on the field too; any other refusal (notOnTeam,
// competitionEnded, notFound) is a toast, and the dialog stays open.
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
  const [user, setUser] = useState<Person | undefined>(undefined);
  const userId = user?.userId;
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [teamError, setTeamError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({ amount: null, reason: null });
  const [pending, setPending] = useState(false);
  const [formRef, focusFirstInvalid] = useInvalidFocus();
  const targets = useQuery(
    api.ledger.adjustmentTargets,
    teamId === undefined ? "skip" : { teamId },
  );

  const people = withChosen(targetOptions(targets ?? []), user);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const refused = fieldErrors(adjustmentIssues({ amount, reason }));
    setTeamError(teamId === undefined ? m["ledger.teamRequired"]() : null);
    setErrors(refused);
    if (teamId === undefined || refused.amount !== null || refused.reason !== null) {
      return focusFirstInvalid();
    }

    setPending(true);
    post({
      teamId,
      ...(userId !== undefined && { userId }),
      amount: Number(amount),
      reason: reason.trim(),
    })
      .then(onDone)
      .catch((error: unknown) => {
        const onField = refusedField(refusalCode(error));
        if (onField === null) return toastRefusal(error);
        setErrors(onField);
        focusFirstInvalid();
      })
      .finally(() => setPending(false));
  };

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-4">
      <Field label={m["ledger.postTeam"]()} error={teamError}>
        <Select
          value={teamId ?? ""}
          onValueChange={(value) => {
            setTeamId(teams.find((team) => team.teamId === value)?.teamId);
            // Another Team's people are not this one's.
            setUser(undefined);
          }}
          options={teams.map((team) => ({ value: team.teamId, label: team.name }))}
        />
      </Field>
      <Field label={m["ledger.user"]()}>
        <Select
          value={userId ?? WHOLE_TEAM}
          onValueChange={(value) => setUser(people.find((person) => person.userId === value))}
          options={[
            { value: WHOLE_TEAM, label: m["ledger.wholeTeam"]() },
            ...people.map((person) => ({ value: person.userId, label: person.name })),
          ]}
        />
      </Field>
      <Field label={m["ledger.amount"]()} hint={m["ledger.amountHint"]()} error={errors.amount}>
        <Input
          inputMode="numeric"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          className="max-w-sm"
        />
      </Field>
      <ReasonField
        label={m["ledger.reason"]()}
        value={reason}
        onChange={setReason}
        error={errors.reason}
      />
      <DialogActions submit={m["ledger.post"]()} pending={pending} />
    </form>
  );
}

// The refusals after which this dialog has nothing left to do: the row is gone
// or already reversed, the Competition has ended, or the manager lost the role.
const CLOSES_REVERSE: readonly (RefusalCode | undefined)[] = [
  "alreadyReversed",
  "notFound",
  "competitionEnded",
  "forbidden",
];

// A blank or over-long reason is refused on the field. A refusal that leaves
// nothing to reverse is a toast, and the dialog closes on the live rows; any
// other failure (a dropped connection) is a toast, and the dialog stays open
// with the typed reason for another try.
export function ReverseForm({ ledgerId, onDone }: { ledgerId: Id<"ledger">; onDone: () => void }) {
  const reverse = useMutation(api.ledger.reverseAdjustment);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const { formRef: reverseRef, error, refuse } = useFieldRefusal();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (refuse(fieldErrors(adjustmentIssues({ reason })).reason)) return;

    setPending(true);
    reverse({ ledgerId, reason: reason.trim() })
      .then(onDone)
      .catch((caught: unknown) => {
        const code = refusalCode(caught);
        const onField = refusedField(code);
        if (onField !== null) return void refuse(onField.reason);
        toastRefusal(caught);
        if (CLOSES_REVERSE.includes(code)) onDone();
      })
      .finally(() => setPending(false));
  };

  return (
    <form ref={reverseRef} noValidate onSubmit={submit} className="flex flex-col gap-4">
      <ReasonField label={m["ledger.reason"]()} value={reason} onChange={setReason} error={error} />
      <DialogActions submit={m["ledger.reverse"]()} pending={pending} />
    </form>
  );
}
