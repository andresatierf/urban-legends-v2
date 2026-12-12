import { api } from "@urban-legends/backend/api";
import { entryRefusalText, refusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { ReasonField, reasonIssue } from "~/components/ReasonField";
import { Button } from "~/components/ui/button";
import { Dialog, DialogActions } from "~/components/ui/dialog";
import { InlineAlert } from "~/components/ui/inline-alert";
import { useFieldRefusal } from "~/lib/invalidFocus";
import { useWrite } from "~/lib/refusal";
import { userName } from "~/components/UserIdentity";

type Entry = FunctionReturnType<typeof api.entries.get>;
type Preview = NonNullable<Entry["preview"]>;

// Each action carries the status the page showed when it was opened, so a
// review of an Entry that changed meanwhile is refused rather than misapplied.
type Opened =
  | { kind: "approve"; from: "pending" | "rejected" }
  | { kind: "reject"; from: "pending" | "approved" };

/** What approving awards, e.g. "Approving awards 20 points (group: 3 of 4)." */
function previewSentence({ points, groupQualified, fulfilledCount, teamSize }: Preview): string {
  const inputs = { count: points, fulfilled: fulfilledCount, teamSize };
  return groupQualified ? m["review.previewGroup"](inputs) : m["review.previewIndividual"](inputs);
}

// A refused review as a sentence: a Cap is named with its member.
function reviewRefusalText(error: unknown, entry: Entry): string {
  return entryRefusalText(error, {
    timeZone: entry.timezone,
    memberName: (userId) => {
      const member = entry.participations.find((p) => p.userId === userId);
      return member === undefined ? undefined : userName(member.user);
    },
  });
}

/**
 * Approve and Reject as `entries.get` allows them (`canApprove`, `canReject`):
 * both on a pending Entry, Reject on an approved one (which reverses its
 * points) and Approve again on a rejected one. Nothing otherwise. The outcome
 * is a toast, or goes to `onDecided` (a review queue moving to the next item).
 */
export function ReviewActions({
  entry,
  onDecided = toast.success,
}: {
  entry: Entry;
  onDecided?: (message: string) => void;
}) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const approve = useMutation(api.entries.approve);

  if (!entry.canApprove && !entry.canReject) return null;
  const close = () => setOpened(null);
  // `canApprove` holds only from `pending` or `rejected`, `canReject` only from `pending` or `approved`.
  const again = entry.status === "rejected";

  return (
    <fieldset aria-label={m["review.actions"]()} className="flex min-w-0 flex-wrap gap-2">
      {entry.canApprove && (
        <Button
          onClick={() => setOpened({ kind: "approve", from: again ? "rejected" : "pending" })}
        >
          {again ? m["review.approveAgain"]() : m["review.approve"]()}
        </Button>
      )}
      {entry.canReject && (
        <Button
          variant="destructive-outline"
          onClick={() =>
            setOpened({
              kind: "reject",
              from: entry.status === "approved" ? "approved" : "pending",
            })
          }
        >
          {m["review.reject"]()}
        </Button>
      )}

      <ConfirmDialog
        open={opened?.kind === "approve"}
        title={
          opened?.from === "rejected" ? m["review.approveAgainTitle"]() : m["review.approveTitle"]()
        }
        body={entry.preview === undefined ? "" : previewSentence(entry.preview)}
        confirmLabel={
          opened?.from === "rejected" ? m["review.approveAgain"]() : m["review.approve"]()
        }
        onConfirm={async () => {
          if (opened?.kind !== "approve") return;
          await approve({ entryId: entry.entryId, from: opened.from });
          onDecided(m["review.approved"]());
        }}
        refusalText={(error) => reviewRefusalText(error, entry)}
        onClose={close}
      />
      <RejectDialog
        opened={opened?.kind === "reject" ? opened : null}
        entry={entry}
        onClose={close}
        onDecided={onDecided}
      />
    </fieldset>
  );
}

// The reason is checked here against the Ledger's limits before any write, and
// an invalid one stays inline. Any other refusal is an alert above the
// actions, and the dialog stays open.
function RejectDialog({
  opened,
  entry,
  onClose,
  onDecided,
}: {
  opened: { from: "pending" | "approved" } | null;
  entry: Entry;
  onClose: () => void;
  onDecided: (message: string) => void;
}) {
  const { formRef, error, refuse } = useFieldRefusal();
  const reject = useMutation(api.entries.reject);
  const [reason, setReason] = useState("");
  const { pending, refused, run, clear } = useWrite((thrown) => reviewRefusalText(thrown, entry));

  const close = () => {
    setReason("");
    refuse(null);
    clear();
    onClose();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (opened === null) return;
    if (refuse(reasonIssue(reason))) return;
    const trimmed = reason.trim();

    const { from } = opened;
    run(() => reject({ entryId: entry.entryId, from, reason: trimmed }), {
      done: () => {
        close();
        onDecided(m["review.rejected"]());
      },
      onField: (thrown) => {
        const onField = refusalCode(thrown) === "invalidReason";
        if (onField) refuse(reasonIssue(""));
        return onField;
      },
    });
  };

  return (
    <Dialog
      open={opened !== null}
      onOpenChange={(next) => !next && close()}
      title={m["review.rejectTitle"]()}
      description={
        opened?.from === "approved" ? m["review.rejectApprovedBody"]() : m["review.rejectBody"]()
      }
    >
      <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-4">
        <ReasonField value={reason} onChange={setReason} error={error} />
        <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
        <DialogActions submit={m["review.reject"]()} pending={pending} />
      </form>
    </Dialog>
  );
}
