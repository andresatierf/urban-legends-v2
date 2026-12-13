import { api } from "@urban-legends/backend/api";
import { entryRefusalText, refusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { ReasonField, reasonIssue } from "~/components/ReasonField";
import {
  approveLabel,
  type Decision,
  ReviewButtons,
  type Undo,
} from "~/components/review/ReviewButtons";
import { Dialog, DialogActions } from "~/components/ui/dialog";
import { InlineAlert } from "~/components/ui/inline-alert";
import { useFieldRefusal } from "~/lib/invalidFocus";
import { useWrite } from "~/lib/refusal";
import { userName } from "~/components/UserIdentity";

type Entry = FunctionReturnType<typeof api.entries.get>;
type Preview = NonNullable<Entry["preview"]>;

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

/** Outside a review queue a decision is a toast. */
function toastDecision({ kind }: Decision) {
  toast.success(kind === "approved" ? m["review.approved"]() : m["review.rejected"]());
}

/**
 * Approve and Reject as `entries.get` allows them (`canApprove`, `canReject`):
 * both on a pending Entry, Reject on an approved one (which reverses its
 * points) and Approve again on a rejected one. Nothing otherwise. Approve acts
 * at once and hands `onDecided` its Undo; each action sends the status the page
 * showed, so a review of an Entry that changed meanwhile is refused rather than
 * misapplied. The outcome is a toast, or goes to `onDecided` (a review queue
 * moving to the next item).
 */
export function ReviewActions({
  entry,
  onDecided = toastDecision,
  keyed = false,
}: {
  entry: Entry;
  onDecided?: (decision: Decision) => void;
  /** In a review queue, whose A and R shortcuts the buttons announce. */
  keyed?: boolean;
}) {
  const [rejecting, setRejecting] = useState<RejectFrom | null>(null);
  const approve = useMutation(api.entries.approve);
  const reject = useMutation(api.entries.reject);
  const refusalText = (error: unknown) => reviewRefusalText(error, entry);
  const { pending, refused, run } = useWrite(refusalText);

  if (!entry.canApprove && !entry.canReject) return null;
  const { entryId } = entry;
  // `canApprove` holds only from `pending` or `rejected`, `canReject` only from `pending` or `approved`.
  const approveFrom = entry.status === "rejected" ? "rejected" : "pending";
  const undo: Undo = {
    run: () => reject({ entryId, from: "approved", reason: m["review.undoReason"]() }),
    refusalText,
  };

  return (
    <ReviewButtons
      preview={entry.preview && previewSentence(entry.preview)}
      approve={entry.canApprove ? approveLabel(approveFrom) : null}
      onApprove={() =>
        run(() => approve({ entryId, from: approveFrom }), {
          done: () => onDecided({ kind: "approved", undo }),
        })
      }
      onReject={
        entry.canReject
          ? () => setRejecting(entry.status === "approved" ? "approved" : "pending")
          : null
      }
      pending={pending}
      refused={refused}
      keyed={keyed}
    >
      <RejectDialog
        from={rejecting}
        entry={entry}
        onClose={() => setRejecting(null)}
        onDecided={() => onDecided({ kind: "rejected" })}
      />
    </ReviewButtons>
  );
}

type RejectFrom = "pending" | "approved";

// The reason is checked here against the Ledger's limits before any write, and
// an invalid one stays inline. Any other refusal is an alert above the
// actions, and the dialog stays open.
function RejectDialog({
  from,
  entry,
  onClose,
  onDecided,
}: {
  from: RejectFrom | null;
  entry: Entry;
  onClose: () => void;
  onDecided: () => void;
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
    if (from === null) return;
    if (refuse(reasonIssue(reason))) return;
    const trimmed = reason.trim();

    run(() => reject({ entryId: entry.entryId, from, reason: trimmed }), {
      done: () => {
        close();
        onDecided();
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
      open={from !== null}
      onOpenChange={(next) => !next && close()}
      title={m["review.rejectTitle"]()}
      description={
        from === "approved" ? m["review.rejectApprovedBody"]() : m["review.rejectBody"]()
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
