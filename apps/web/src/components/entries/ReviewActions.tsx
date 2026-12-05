import { Dialog } from "@base-ui/react/dialog";
import { api } from "@urban-legends/backend/api";
import { ADJUSTMENT_REASON_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useId, useState } from "react";
import { toast } from "sonner";
import { input } from "~/components/CompetitionDetailsFields";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { Button, buttonVariants } from "~/components/ui/button";
import { userName } from "~/components/UserIdentity";
import { entryRefusalText, refusalCode } from "~/lib/refusal";

type Entry = FunctionReturnType<typeof api.entries.get>;
type Preview = NonNullable<Entry["preview"]>;

// Each action carries the status the page showed when it was opened, so a
// review of an Entry that changed meanwhile is refused rather than misapplied.
type Opened = { kind: "approve"; from: "pending" | "rejected" } | { kind: "reject"; from: "pending" | "approved" };

/** What approving awards, e.g. "Approving awards 20 points (group: 3 of 4)." */
export function previewSentence({ points, groupQualified, fulfilledCount, teamSize }: Preview): string {
  const inputs = { count: points, fulfilled: fulfilledCount, teamSize };
  return groupQualified ? m["review.previewGroup"](inputs) : m["review.previewIndividual"](inputs);
}

// A refused review as a sentence: a status that moved on since the page loaded
// says so, a Cap is named with its member, anything else is its own message.
function reviewRefusalText(error: unknown, entry: Entry): string {
  if (refusalCode(error) === "invalidTransition") return m["review.entryChanged"]();
  return entryRefusalText(error, {
    timeZone: entry.timezone,
    memberName: (userId) => {
      const member = entry.participations.find((p) => p.userId === userId);
      return member === undefined ? undefined : userName(member.user);
    },
  });
}

/**
 * Approve and Reject for a viewer with `review` on the Entry's Team: Approve
 * and Reject on a pending Entry, Reject on an approved one (which reverses its
 * points) and Approve again on a rejected one. Nothing otherwise.
 */
export function ReviewActions({ entry }: { entry: Entry }) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const approve = useMutation(api.entries.approve);

  if (!entry.canReview) return null;
  const { status } = entry;
  const close = () => setOpened(null);

  return (
    <div role="group" aria-label={m["review.actions"]()} className="flex flex-wrap gap-2">
      {status === "pending" && (
        <Button onClick={() => setOpened({ kind: "approve", from: "pending" })}>{m["review.approve"]()}</Button>
      )}
      {status === "rejected" && (
        <Button onClick={() => setOpened({ kind: "approve", from: "rejected" })}>{m["review.approveAgain"]()}</Button>
      )}
      {(status === "pending" || status === "approved") && (
        <Button variant="destructive" onClick={() => setOpened({ kind: "reject", from: status })}>
          {m["review.reject"]()}
        </Button>
      )}

      <ConfirmDialog
        open={opened?.kind === "approve"}
        title={opened?.from === "rejected" ? m["review.approveAgainTitle"]() : m["review.approveTitle"]()}
        body={entry.preview === undefined ? "" : previewSentence(entry.preview)}
        confirmLabel={opened?.from === "rejected" ? m["review.approveAgain"]() : m["review.approve"]()}
        onConfirm={async () => {
          if (opened?.kind !== "approve") return;
          try {
            await approve({ entryId: entry.entryId, from: opened.from });
            toast.success(m["review.approved"]());
          } catch (error) {
            toast.error(reviewRefusalText(error, entry));
          }
        }}
        onClose={close}
      />
      <RejectDialog opened={opened?.kind === "reject" ? opened : null} entry={entry} onClose={close} />
    </div>
  );
}

// The reason is checked here against the Ledger's limits before any write, and
// an invalid one stays inline. Any other refusal is a toast, and the dialog
// closes for the live page to show what is true.
function RejectDialog({
  opened,
  entry,
  onClose,
}: {
  opened: { from: "pending" | "approved" } | null;
  entry: Entry;
  onClose: () => void;
}) {
  const id = useId();
  const reject = useMutation(api.entries.reject);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const close = () => {
    setReason("");
    setError(null);
    onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (opened === null) return;
    const trimmed = reason.trim();
    if (trimmed === "" || trimmed.length > ADJUSTMENT_REASON_MAX) {
      setError(m["error.invalidReason"]());
      return;
    }

    setPending(true);
    try {
      await reject({ entryId: entry.entryId, from: opened.from, reason: trimmed });
      toast.success(m["review.rejected"]());
      close();
    } catch (thrown) {
      if (refusalCode(thrown) === "invalidReason") {
        setError(m["error.invalidReason"]());
      } else {
        toast.error(reviewRefusalText(thrown, entry));
        close();
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog.Root open={opened !== null} onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-md max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-lg ring-1 ring-foreground/10 outline-none">
          <Dialog.Title className="font-heading text-lg font-semibold">{m["review.rejectTitle"]()}</Dialog.Title>
          <Dialog.Description className="text-sm text-muted-foreground">
            {opened?.from === "approved" ? m["review.rejectApprovedBody"]() : m["review.rejectBody"]()}
          </Dialog.Description>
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
              <Dialog.Close className={buttonVariants({ variant: "outline" })}>{m["common.cancel"]()}</Dialog.Close>
              <Button type="submit" variant="destructive" disabled={pending}>
                {m["review.reject"]()}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
