import { Dialog } from "@base-ui/react/dialog";
import { api } from "@urban-legends/backend/api";
import { ADJUSTMENT_REASON_MAX, refusalCode, refusalMessage } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useId, useState } from "react";
import { toast } from "sonner";
import { input } from "~/components/CompetitionDetailsFields";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { Button, buttonVariants } from "~/components/ui/button";
import { FormDialog } from "~/components/ui/dialog";

type Claim = FunctionReturnType<typeof api.missionClaims.get>;

// Each action carries the status the page showed when it was opened, so a
// review of a claim that changed meanwhile is refused rather than misapplied.
type Opened = { kind: "approve"; from: "pending" | "rejected" } | { kind: "reject"; from: "pending" | "approved" };

/** A refused review as a sentence; a stale `from` reads as the claim having changed. */
export function claimReviewRefusalText(error: unknown): string {
  return refusalCode(error) === "invalidTransition" ? m["missionClaim.changedMeanwhile"]() : refusalMessage(error);
}

/**
 * Approve and Reject for a viewer `missionClaims.get` lets review
 * (`canReview`): both on a pending claim, Reject on an approved one (which
 * reverses its points) and Approve again on a rejected one.
 */
export function ClaimReviewActions({ claim }: { claim: Claim }) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const approve = useMutation(api.missionClaims.approve);

  if (!claim.canReview || claim.status === "withdrawn") return null;
  const close = () => setOpened(null);
  const { status } = claim;
  const again = opened?.kind === "approve" && opened.from === "rejected";

  return (
    <div role="group" aria-label={m["review.actions"]()} className="flex flex-wrap gap-2">
      {status !== "approved" && (
        <Button onClick={() => setOpened({ kind: "approve", from: status })}>
          {status === "rejected" ? m["review.approveAgain"]() : m["review.approve"]()}
        </Button>
      )}
      {status !== "rejected" && (
        <Button variant="destructive" onClick={() => setOpened({ kind: "reject", from: status })}>
          {m["review.reject"]()}
        </Button>
      )}

      <ConfirmDialog
        open={opened?.kind === "approve"}
        title={again ? m["missionClaim.approveAgainTitle"]() : m["missionClaim.approveTitle"]()}
        body={claim.points === undefined ? "" : m["missionClaim.approvePreview"]({ count: claim.points })}
        confirmLabel={again ? m["review.approveAgain"]() : m["review.approve"]()}
        onConfirm={async () => {
          if (opened?.kind !== "approve") return;
          try {
            await approve({ claimId: claim.claimId, from: opened.from });
            toast.success(m["missionClaim.approved"]());
          } catch (error) {
            toast.error(claimReviewRefusalText(error));
          }
        }}
        onClose={close}
      />
      <FormDialog
        open={opened?.kind === "reject"}
        onOpenChange={(next) => !next && close()}
        title={m["missionClaim.rejectTitle"]()}
        description={opened?.from === "approved" ? m["review.rejectApprovedBody"]() : m["review.rejectBody"]()}
      >
        {opened?.kind === "reject" && <RejectForm claim={claim} from={opened.from} onDone={close} />}
      </FormDialog>
    </div>
  );
}

// The reason is checked here against the Ledger's limits before any write, and
// an invalid one stays inline. Any other refusal is a toast, and the dialog
// closes for the live page to show what is true.
function RejectForm({ claim, from, onDone }: { claim: Claim; from: "pending" | "approved"; onDone: () => void }) {
  const id = useId();
  const reject = useMutation(api.missionClaims.reject);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (trimmed === "" || trimmed.length > ADJUSTMENT_REASON_MAX) {
      setError(m["error.invalidReason"]());
      return;
    }

    setPending(true);
    try {
      await reject({ claimId: claim.claimId, from, reason: trimmed });
      toast.success(m["missionClaim.rejected"]());
      onDone();
    } catch (thrown) {
      if (refusalCode(thrown) === "invalidReason") {
        setError(m["error.invalidReason"]());
        setPending(false);
      } else {
        toast.error(claimReviewRefusalText(thrown));
        onDone();
      }
    }
  };

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {m["review.reason"]()}
        </label>
        <textarea
          id={id}
          value={reason}
          rows={3}
          required
          maxLength={ADJUSTMENT_REASON_MAX}
          aria-invalid={error !== null}
          onChange={(event) => setReason(event.target.value)}
          className={`${input} max-w-none py-2`}
        />
        {error !== null && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Dialog.Close type="button" className={buttonVariants({ variant: "outline" })}>
          {m["common.cancel"]()}
        </Dialog.Close>
        <Button type="submit" variant="destructive" disabled={pending}>
          {m["review.reject"]()}
        </Button>
      </div>
    </form>
  );
}
