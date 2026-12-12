import { api } from "@urban-legends/backend/api";
import { refusalCode, refusalMessage } from "@urban-legends/domain";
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

type Claim = FunctionReturnType<typeof api.missionClaims.get>;

// Each action carries the status the page showed when it was opened, so a
// review of a claim that changed meanwhile is refused rather than misapplied.
type Opened =
  | { kind: "approve"; from: "pending" | "rejected" }
  | { kind: "reject"; from: "pending" | "approved" };

/** A refused review as a sentence; a stale `from` reads as the claim having changed. */
function claimReviewRefusalText(error: unknown): string {
  return refusalCode(error) === "invalidTransition"
    ? m["missionClaim.changedMeanwhile"]()
    : refusalMessage(error);
}

/**
 * Approve and Reject for a viewer `missionClaims.get` lets review
 * (`canReview`): both on a pending claim, Reject on an approved one (which
 * reverses its points) and Approve again on a rejected one. The outcome is a
 * toast, or goes to `onDecided` (a review queue moving to the next item).
 */
export function ClaimReviewActions({
  claim,
  onDecided = toast.success,
}: {
  claim: Claim;
  onDecided?: (message: string) => void;
}) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const approve = useMutation(api.missionClaims.approve);

  if (!claim.canReview || claim.status === "withdrawn") return null;
  const close = () => setOpened(null);
  const { status } = claim;
  const again = opened?.kind === "approve" && opened.from === "rejected";

  return (
    <fieldset aria-label={m["review.actions"]()} className="flex min-w-0 flex-wrap gap-2">
      {status !== "approved" && (
        <Button onClick={() => setOpened({ kind: "approve", from: status })}>
          {status === "rejected" ? m["review.approveAgain"]() : m["review.approve"]()}
        </Button>
      )}
      {status !== "rejected" && (
        <Button
          variant="destructive-outline"
          onClick={() => setOpened({ kind: "reject", from: status })}
        >
          {m["review.reject"]()}
        </Button>
      )}

      <ConfirmDialog
        open={opened?.kind === "approve"}
        title={again ? m["missionClaim.approveAgainTitle"]() : m["missionClaim.approveTitle"]()}
        body={
          claim.points === undefined
            ? ""
            : m["missionClaim.approvePreview"]({ count: claim.points })
        }
        confirmLabel={again ? m["review.approveAgain"]() : m["review.approve"]()}
        onConfirm={async () => {
          if (opened?.kind !== "approve") return;
          await approve({ claimId: claim.claimId, from: opened.from });
          onDecided(m["missionClaim.approved"]());
        }}
        refusalText={claimReviewRefusalText}
        onClose={close}
      />
      <Dialog
        open={opened?.kind === "reject"}
        onOpenChange={(next) => !next && close()}
        title={m["missionClaim.rejectTitle"]()}
        description={
          opened?.from === "approved" ? m["review.rejectApprovedBody"]() : m["review.rejectBody"]()
        }
      >
        {opened?.kind === "reject" && (
          <RejectForm
            claim={claim}
            from={opened.from}
            onDone={() => {
              close();
              onDecided(m["missionClaim.rejected"]());
            }}
          />
        )}
      </Dialog>
    </fieldset>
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
