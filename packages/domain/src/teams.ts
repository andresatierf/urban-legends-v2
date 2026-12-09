import type { Membership } from "./authority";

// The Team and JoinRequest limits the backend enforces and the clients mirror,
// and the roster rules both apps' Team screens show.

// A pending JoinRequest expires seven days after it is created.
export const JOIN_REQUEST_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// A Team name, once trimmed.
export const TEAM_NAME_MAX = 40;

// The optional message on a JoinRequest.
export const JOIN_MESSAGE_MAX = 280;

/** How many more members a Team needs to reach its Configuration's minimum team size. */
export function membersNeeded(team: { memberCount: number; teamSize: { min: number } }): number {
  return Math.max(0, team.teamSize.min - team.memberCount);
}

// What a TeamMember's Leave does.
type LeaveOutcome = "leave" | "transferFirst" | "disband";

/**
 * What Leave does for a TeamMember of a Team with `memberCount` members: a
 * Captain with others on it must transfer captaincy first, and a Captain alone
 * on it disbands it by leaving.
 */
export function leaveOutcome(membership: Membership, memberCount: number): LeaveOutcome {
  if (membership !== "captain") return "leave";
  return memberCount > 1 ? "transferFirst" : "disband";
}
