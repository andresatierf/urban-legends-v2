import { api } from "@urban-legends/backend/api";
import { ADJUSTMENT_REASON_MAX, entryRefusalText, refusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useId, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { ReasonField } from "~/components/ReasonField";
import { Refusal, useWrite } from "~/components/Refusal";
import { Button } from "~/components/ui/button";
import { Dialog, DialogActions } from "~/components/ui/dialog";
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
 * points) and Approve again on a rejected one. Nothing otherwise.
 */
export function ReviewActions({ entry }: { entry: Entry }) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const approve = useMutation(api.entries.approve);

  if (!entry.canApprove && !entry.canReject) return null;
  const close = () => setOpened(null);
  // `canApprove` holds only from `pending` or `rejected`, `canReject` only from `pending` or `approved`.
  const again = entry.status === "rejected";

  return (
    <div role="group" aria-label={m["review.actions"]()} className="flex flex-wrap gap-2">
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
          toast.success(m["review.approved"]());
        }}
        refusalText={(error) => reviewRefusalText(error, entry)}
        onClose={close}
      />
      <RejectDialog
        opened={opened?.kind === "reject" ? opened : null}
        entry={entry}
        onClose={close}
      />
    </div>
  );
}

// The reason is checked here against the Ledger's limits before any write, and
// an invalid one stays inline. Any other refusal is an alert above the
// actions, and the dialog stays open.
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
  const { pending, refused, run, clear } = useWrite((thrown) => reviewRefusalText(thrown, entry));

  const close = () => {
    setReason("");
    setError(null);
    clear();
    onClose();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (opened === null) return;
    const trimmed = reason.trim();
    if (trimmed === "" || trimmed.length > ADJUSTMENT_REASON_MAX) {
      setError(m["error.invalidReason"]());
      return;
    }

    const { from } = opened;
    run(() => reject({ entryId: entry.entryId, from, reason: trimmed }), {
      done: () => {
        toast.success(m["review.rejected"]());
        close();
      },
      onField: (thrown) => {
        const onField = refusalCode(thrown) === "invalidReason";
        if (onField) setError(m["error.invalidReason"]());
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
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <ReasonField id={id} value={reason} onChange={setReason} error={error} />
        <Refusal refused={refused} />
        <DialogActions submit={m["review.reject"]()} pending={pending} />
      </form>
    </Dialog>
  );
}
