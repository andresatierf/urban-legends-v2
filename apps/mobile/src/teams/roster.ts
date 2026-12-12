import type { CompetitionStatus, Membership, TeamRole } from "@urban-legends/domain";

// The rules behind My Team's roster actions. The server re-checks every write.

/** The Captain answers join requests and sends invites while registration is open, the only time either lands. */
export function answersJoinRequests(
  membership: Membership | undefined,
  status: CompetitionStatus,
): boolean {
  return membership === "captain" && status === "registration";
}

/** Only the Captain transfers captaincy to, or removes, another member, and not once the roster is frozen. */
export function canManageMember(
  membership: Membership,
  status: CompetitionStatus,
  role: TeamRole,
): boolean {
  return membership === "captain" && status !== "ended" && role !== "captain";
}
