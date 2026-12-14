import { api } from "@urban-legends/backend/api";
import { refusalCode, refusalMessage } from "@urban-legends/domain";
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

type Claim = FunctionReturnType<typeof api.missionClaims.get>;

/** A refused review as a sentence; a stale `from` reads as the claim having changed. */
function claimReviewRefusalText(error: unknown): string {
  return refusalCode(error) === "invalidTransition"
    ? m["missionClaim.changedMeanwhile"]()
    : refusalMessage(error);
}

/** Outside a review queue a decision is a toast. */
function toastDecision({ kind }: Decision) {
  toast.success(kind === "approved" ? m["missionClaim.approved"]() : m["missionClaim.rejected"]());
}

type RejectFrom = "pending" | "approved";

/**
 * Approve and Reject for a viewer `missionClaims.get` lets review
 * (`canReview`): both on a pending claim, Reject on an approved one (which
 * reverses its points) and Approve again on a rejected one. Approve acts at
 * once and hands `onDecided` its Undo; each action sends the status the page
 * showed, so a review of a claim that changed meanwhile is refused rather than
 * misapplied. The outcome is a toast, or goes to `onDecided` (a review queue
 * moving to the next item).
 */
export function ClaimReviewActions({
  claim,
  onDecided = toastDecision,
  keyed = false,
}: {
  claim: Claim;
  onDecided?: (decision: Decision) => void;
  /** In a review queue, whose A and R shortcuts the buttons announce. */
  keyed?: boolean;
}) {
  const [rejecting, setRejecting] = useState<RejectFrom | null>(null);
  const approve = useMutation(api.missionClaims.approve);
  const reject = useMutation(api.missionClaims.reject);
  const { pending, refused, run } = useWrite(claimReviewRefusalText);

  if (!claim.canReview || claim.status === "withdrawn") return null;
  const { claimId, status } = claim;
  const close = () => setRejecting(null);
  const undo: Undo = {
    run: () => reject({ claimId, from: "approved", reason: m["review.undoReason"]() }),
    refusalText: claimReviewRefusalText,
  };

  return (
    <ReviewButtons
      preview={
        claim.points === undefined
          ? undefined
          : m["missionClaim.approvePreview"]({ count: claim.points })
      }
      approve={status === "approved" ? null : approveLabel(status)}
      onApprove={() => {
        if (status === "approved") return;
        run(() => approve({ claimId, from: status }), {
          done: () => onDecided({ kind: "approved", undo }),
        });
      }}
      onReject={status === "rejected" ? null : () => setRejecting(status)}
      pending={pending}
      refused={refused}
      keyed={keyed}
    >
      <Dialog
        open={rejecting !== null}
        onOpenChange={(next) => !next && close()}
        title={m["missionClaim.rejectTitle"]()}
        description={
          rejecting === "approved" ? m["review.rejectApprovedBody"]() : m["review.rejectBody"]()
        }
      >
        {rejecting !== null && (
          <RejectForm
            claim={claim}
            from={rejecting}
            onDone={() => {
              close();
              onDecided({ kind: "rejected" });
            }}
          />
        )}
      </Dialog>
    </ReviewButtons>
  );
}

// The reason is checked here against the Ledger's limits before any write, and
// an invalid one stays inline. Any other refusal is an alert above the
// actions, and the dialog stays open.
function RejectForm({
  claim,
  from,
  onDone,
}: {
  claim: Claim;
  from: "pending" | "approved";
  onDone: () => void;
}) {
  const { formRef, error, refuse } = useFieldRefusal();
  const reject = useMutation(api.missionClaims.reject);
  const [reason, setReason] = useState("");
  const { pending, refused, run } = useWrite(claimReviewRefusalText);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (refuse(reasonIssue(reason))) return;
    const trimmed = reason.trim();

    run(() => reject({ claimId: claim.claimId, from, reason: trimmed }), {
      done: () => {
        onDone();
      },
      onField: (thrown) => {
        const onField = refusalCode(thrown) === "invalidReason";
        if (onField) refuse(reasonIssue(""));
        return onField;
      },
    });
  };

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-4">
      <ReasonField value={reason} onChange={setReason} error={error} />
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      <DialogActions submit={m["review.reject"]()} pending={pending} />
    </form>
  );
}
