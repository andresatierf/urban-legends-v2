import type { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { CompetitionStatus, Membership } from "@urban-legends/domain";
import type { FunctionReturnType } from "convex/server";
import { answersJoinRequests } from "../teams/roster";

// Where the viewer stands in the selected Competition, read from users.viewer
// with its `competitionId`. Each is undefined while the viewer is loading.

export type Viewer = FunctionReturnType<typeof api.users.viewer>;

/** The viewer's Membership in the Competition. */
export function membershipIn(viewer: Viewer | undefined): Membership | undefined {
  return viewer !== undefined && "membership" in viewer ? viewer.membership : undefined;
}

/** The viewer's live Team, which a Spectator has none of. */
export function teamIdIn(viewer: Viewer | undefined): Id<"teams"> | undefined {
  return viewer !== undefined && "teamId" in viewer ? viewer.teamId : undefined;
}

/**
 * A Competition role, or the Admin System role: reviewing and managing live on
 * the web, where the phone points them.
 */
export function hasCompetitionRoleOrAdmin(viewer: Viewer | undefined): boolean {
  if (viewer === undefined || !("membership" in viewer)) return false;
  return viewer.competitionRole !== undefined || viewer.systemRoles.includes("admin");
}

/** Only a Spectator, and only while registration is open, can create or ask to join a Team. */
export function canJoinTeams(status: CompetitionStatus, viewer: Viewer | undefined): boolean {
  return status === "registration" && membershipIn(viewer) === "spectator";
}

/**
 * What Home shows as waiting on the viewer: a Captain's Team with join requests to
 * answer while registration is open, and a Player's Entries to fulfil while active.
 */
export function homeCards(
  status: CompetitionStatus,
  viewer: Viewer | undefined,
): { requestsFor: Id<"teams"> | undefined; entriesNeedingYou: boolean } {
  const teamId = teamIdIn(viewer);
  return {
    requestsFor: answersJoinRequests(membershipIn(viewer), status) ? teamId : undefined,
    entriesNeedingYou: status === "active" && teamId !== undefined,
  };
}
