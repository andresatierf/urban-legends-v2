import type { Doc, Id } from "./_generated/dataModel";
import type { ObservedMutationCtx } from "./functions";

// What a review of an Entry or a MissionClaim emits: its product event, and the same facts on the call's wide
// event. The caller has made the change; `row` is as it was before.

/** What a review acted on. */
type Reviewed = {
  row: Pick<Doc<"entries"> | Doc<"missionClaims">, "status" | "reviewedAt" | "updatedAt">;
  /** When a pending row became so. */
  pendingSince: number;
} & (
  | { kind: "entry"; ref: { entry_id: string; competition_id: string } }
  | { kind: "mission_claim"; ref: { mission_claim_id: string; competition_id: string } }
);

/** The whole milliseconds since `instant`; a `_creationTime` has a fraction. */
export function msSince(instant: number): number {
  return Math.max(0, Math.round(Date.now() - instant));
}

// `from` is the status the review found, and `wait_ms` how long the row had been in it: a reviewed row since
// that review.
function reviewFields<From extends string>(
  from: From,
  { row, pendingSince }: Reviewed,
  reviewedBy: Id<"users"> | undefined,
) {
  return {
    review_mode: reviewedBy === undefined ? "auto" : "manual",
    from,
    wait_ms: msSince(from === "pending" ? pendingSince : (row.reviewedAt ?? row.updatedAt)),
  } as const;
}

/** An approval; under auto review `reviewedBy` is absent. */
export function approved(
  ctx: ObservedMutationCtx,
  target: Reviewed,
  reviewedBy: Id<"users"> | undefined,
): void {
  const from = target.row.status === "rejected" ? "rejected" : "pending";
  const review = reviewFields(from, target, reviewedBy);
  ctx.event.queue(`${target.kind}_approved`, { ...target.ref, ...review });
  ctx.event.set({ ...review, to: "approved" });
}

export function rejected(
  ctx: ObservedMutationCtx,
  target: Reviewed,
  from: "pending" | "approved",
  reviewedBy: Id<"users">,
): void {
  const review = reviewFields(from, target, reviewedBy);
  ctx.event.queue(`${target.kind}_rejected`, { ...target.ref, ...review });
  ctx.event.set({ ...review, to: "rejected" });
}
