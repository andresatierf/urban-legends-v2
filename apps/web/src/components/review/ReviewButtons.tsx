import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";
import { Button } from "~/components/ui/button";
import { InlineAlert } from "~/components/ui/inline-alert";
import type { Refused } from "~/lib/refusal";

/** Taking an approval back: rejecting it with a set reason, which writes its Reversals. */
export type Undo = { run: () => Promise<unknown>; refusalText: (error: unknown) => string };

/** What a review decided, for the page's toast or the review queue moving on. */
export type Decision = { kind: "approved"; undo: Undo } | { kind: "rejected" };

/** Approve's label: "Approve again" on a rejected item. */
export function approveLabel(from: "pending" | "rejected") {
  return from === "rejected" ? m["review.approveAgain"]() : m["review.approve"]();
}

/** The review queue's shortcut for each action, on the button that carries it. */
const KEYS = { approve: "A", reject: "R" } as const;

/**
 * docs/design/components.md#reviewactions: what approving awards, then the
 * actions as a labelled group. Approve is `default` and acts at once; Reject is
 * `destructive-outline` and opens its reason Dialog (`children`). A refused
 * approval is an InlineAlert above the actions, and takes focus. `keyed` marks
 * the review queue's A and R shortcuts on the buttons.
 */
export function ReviewButtons({
  preview,
  approve,
  onApprove,
  onReject,
  pending,
  refused,
  keyed,
  children,
}: {
  preview: string | undefined;
  /** Approve's label, or null when approving is not offered. */
  approve: string | null;
  onApprove: () => void;
  /** Opens Reject's reason Dialog, or null when rejecting is not offered. */
  onReject: (() => void) | null;
  pending: boolean;
  refused: Refused;
  keyed: boolean;
  children: ReactNode;
}) {
  const key = (action: keyof typeof KEYS) => ({
    "data-review-action": action,
    "aria-keyshortcuts": keyed ? KEYS[action] : undefined,
  });
  return (
    <div className="flex flex-col gap-3">
      {approve !== null && preview !== undefined && <p>{preview}</p>}
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      <fieldset aria-label={m["review.actions"]()} className="flex min-w-0 flex-wrap gap-2">
        {approve !== null && (
          <Button pending={pending} onClick={onApprove} {...key("approve")}>
            {approve}
          </Button>
        )}
        {onReject !== null && (
          <Button variant="destructive-outline" onClick={onReject} {...key("reject")}>
            {m["review.reject"]()}
          </Button>
        )}
        {children}
      </fieldset>
    </div>
  );
}
