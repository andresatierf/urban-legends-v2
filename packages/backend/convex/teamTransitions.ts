import type { BackendEvents } from "@urban-legends/domain";

import type { Doc } from "./_generated/dataModel";
import type { ObservedMutationCtx } from "./functions";

// How a pending JoinRequest is resolved and how a TeamMember's stint ends. Every path goes through here,
// whoever or whatever makes the change, so that each one also emits its product event.

type JoinRequest = Doc<"joinRequests">;

const kindOf = ({ initiator }: Pick<JoinRequest, "initiator">) =>
  initiator === "user" ? "request" : "invite";

export function joinRequestCreated(
  ctx: ObservedMutationCtx,
  row: Pick<JoinRequest, "initiator" | "competitionId">,
): void {
  ctx.event.queue("join_request_created", {
    kind: kindOf(row),
    competition_id: row.competitionId,
  });
}

/**
 * Resolves a pending row at `at`. The User or Team that answered or withdrew it passes `respondedAt` and
 * `respondedBy`; both stay absent on a system resolution, which has a `resolutionReason` instead.
 */
export async function resolveJoinRequest(
  ctx: ObservedMutationCtx,
  row: JoinRequest,
  at: number,
  resolution: { status: Exclude<JoinRequest["status"], "pending"> } & Partial<
    Pick<JoinRequest, "respondedAt" | "respondedBy" | "resolutionReason">
  >,
): Promise<void> {
  await ctx.db.patch(row._id, { ...resolution, updatedAt: at });
  ctx.event.queue(`join_request_${resolution.status}`, {
    kind: kindOf(row),
    // Convex's creation time has a fraction.
    open_ms: Math.round(at - row._creationTime),
    competition_id: row.competitionId,
  });
}

export type LeftCause = BackendEvents["team_member_left"]["cause"];

/** Ends a live stint at `at`. */
export async function endStint(
  ctx: ObservedMutationCtx,
  stint: Doc<"teamMembers">,
  cause: LeftCause,
  at: number,
): Promise<void> {
  await ctx.db.patch(stint._id, { leftAt: at, updatedAt: at });
  ctx.event.queue("team_member_left", {
    team_id: stint.teamId,
    cause,
    competition_id: stint.competitionId,
  });
}
