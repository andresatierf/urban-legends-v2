import type { TeamClaimState } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { formatInstant } from "../competition/format";

type MissionStatus = "draft" | "open" | "closed";
type ClaimStatus = "pending" | "approved" | "rejected" | "withdrawn";

/** Each Mission status's translated label. */
export const MISSION_STATUS_LABEL: Record<MissionStatus, () => string> = {
  draft: m["mission.status.draft"],
  open: m["mission.status.open"],
  closed: m["mission.status.closed"],
};

/** Each MissionClaim status's translated label. */
export const CLAIM_STATUS_LABEL: Record<ClaimStatus, () => string> = {
  pending: m["missionClaim.status.pending"],
  approved: m["missionClaim.status.approved"],
  rejected: m["missionClaim.status.rejected"],
  withdrawn: m["missionClaim.status.withdrawn"],
};

/** The Team's state on a Mission row: Claimable (Unlimited), N left, Pending or Completed. */
export function claimStateLabel(state: TeamClaimState): string {
  switch (state.kind) {
    case "claimable":
      return state.completionsLeft === null
        ? m["mission.state.claimable"]()
        : m["mission.state.left"]({ count: state.completionsLeft });
    case "pending":
      return m["mission.state.pending"]();
    case "completed":
      return m["mission.state.completed"]();
  }
}

/** A Mission's window as wall times in the Competition's zone. */
export function missionWindow(mission: { startsAt: number; endsAt: number }, timeZone: string): string {
  return m["mission.window"]({
    start: formatInstant(mission.startsAt, timeZone),
    end: formatInstant(mission.endsAt, timeZone),
  });
}

/** The most images of Evidence a claim carries, as the server refuses beyond it. */
export { CLAIM_EVIDENCE_MAX } from "@urban-legends/domain";

type ClaimBlock = "notOnTeam" | "competitionEnded" | "competitionNotActive" | "invalidTransition" | "claimPending" | "completionLimitReached";

/**
 * Why a Team cannot claim a Mission (`missions.get`'s `claimBlockedBy`) as a
 * sentence; `notOnTeam` has none, as Claim is not offered to a Spectator.
 */
export const CLAIM_BLOCKED: Record<Exclude<ClaimBlock, "notOnTeam">, () => string> = {
  competitionEnded: m["mission.claimBlocked.competitionEnded"],
  competitionNotActive: m["mission.claimBlocked.competitionNotActive"],
  invalidTransition: m["mission.claimBlocked.invalidTransition"],
  claimPending: m["mission.claimBlocked.claimPending"],
  completionLimitReached: m["mission.claimBlocked.completionLimitReached"],
};
