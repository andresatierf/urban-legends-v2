import type { CompetitionStatus, Membership, TeamRole } from "@urban-legends/domain";

// The rules behind My Team's roster actions. The server re-checks every write.

type TeamSize = { memberCount: number; teamSize: { min: number } };

/** How many more members the Team needs to reach its minimum size. */
export function missingMembers(team: TeamSize): number {
  return Math.max(0, team.teamSize.min - team.memberCount);
}

/**
 * What the viewer's Leave does: a Captain alone on the Team disbands it, and one
 * with others on it must transfer captaincy first.
 */
export function leaving(team: TeamSize, membership: Membership): { disbands: boolean; mustTransferFirst: boolean } {
  const captain = membership === "captain";
  const solo = team.memberCount === 1;
  return { disbands: captain && solo, mustTransferFirst: captain && !solo };
}

/** The Captain answers join requests and sends invites while registration is open, the only time either lands. */
export function answersJoinRequests(membership: Membership | undefined, status: CompetitionStatus): boolean {
  return membership === "captain" && status === "registration";
}

/** Only the Captain transfers captaincy to, or removes, another member, and not once the roster is frozen. */
export function canManageMember(membership: Membership, status: CompetitionStatus, role: TeamRole): boolean {
  return membership === "captain" && status !== "ended" && role !== "captain";
}
