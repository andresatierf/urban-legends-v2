import { type CompetitionStatus, can, type Grants, type Membership } from "@urban-legends/domain";

type Viewer = { status: CompetitionStatus; grants: Grants; membership: Membership; ownTeamId?: string | undefined };
type TeamFacts = { teamId: string; deletedAt?: number | undefined; memberCount: number; teamSize: { min: number } };

/**
 * What the Team page offers its viewer. `leave` is how the viewer's own Team
 * lets them go: a Captain with others on it hands over first, and alone leaving
 * disbands it. `needed` is how many members the viewer's own Team lacks for its
 * minimum while the Competition takes them, else 0. An ended Competition or a
 * deleted Team changes no more, so neither offers an action.
 */
export function teamActions(viewer: Viewer, team: TeamFacts) {
  const actionable = viewer.status !== "ended" && team.deletedAt === undefined;
  const isOwn = viewer.ownTeamId === team.teamId;
  const counting = viewer.status === "registration" || viewer.status === "active";
  return {
    leave: actionable && isOwn ? leaveAs(viewer.membership, team.memberCount) : null,
    edit: actionable && can(viewer.grants, "captainTeam", { teamId: team.teamId }),
    softDelete: actionable && can(viewer.grants, "manageCompetition"),
    needed: isOwn && counting ? Math.max(0, team.teamSize.min - team.memberCount) : 0,
  };
}

function leaveAs(membership: Membership, memberCount: number) {
  if (membership !== "captain") return "leave" as const;
  return memberCount > 1 ? ("transferFirst" as const) : ("disband" as const);
}
