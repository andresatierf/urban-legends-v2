import type { BackendEvents } from "@urban-legends/domain";

import type { Doc } from "./_generated/dataModel";
import type { ObservedMutationCtx } from "./functions";

// How a pending JoinRequest is resolved and how a TeamMember's stint ends. Every path goes through here,
// whoever or whatever makes the change, so that each one also emits its product event and fills in the call's
// wide event. A cascade over many rows passes `oneOfMany(ctx)`.

type JoinRequest = Doc<"joinRequests">;

const kindOf = ({ initiator }: Pick<JoinRequest, "initiator">) =>
  initiator === "user" ? "request" : "invite";

type JoinRequestRef = Pick<JoinRequest, "_id" | "teamId" | "initiator" | "competitionId">;

/** What the wide event of a call on one JoinRequest says of it, whatever comes of the call. */
export function joinRequestFields(row: JoinRequestRef) {
  return {
    join_request_id: row._id,
    kind: kindOf(row),
    team_id: row.teamId,
    competition_id: row.competitionId,
  };
}

export function joinRequestCreated(ctx: ObservedMutationCtx, row: JoinRequestRef): void {
  ctx.event.set({ ...joinRequestFields(row), to: "pending" });
  ctx.event.queue("join_request_created", {
    kind: kindOf(row),
    competition_id: row.competitionId,
  });
}

/**
 * Resolves a pending row at `at`. The User or Team that answered or withdrew it passes `respondedAt` and
 * `respondedBy`. An expiry passes `respondedAt` alone; any other system resolution passes neither, and a
 * `resolutionReason` instead.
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
  // Convex's creation time has a fraction.
  const open_ms = Math.round(at - row._creationTime);
  ctx.event.set({ ...joinRequestFields(row), from: "pending", to: resolution.status, open_ms });
  ctx.event.queue(`join_request_${resolution.status}`, {
    kind: kindOf(row),
    open_ms,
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
  ctx.event.set({ team_id: stint.teamId, competition_id: stint.competitionId, cause });
  ctx.event.queue("team_member_left", {
    team_id: stint.teamId,
    cause,
    competition_id: stint.competitionId,
  });
}
