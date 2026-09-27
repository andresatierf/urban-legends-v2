// The Authority rules: who may do what, as one pure function over a snapshot of
// a User's grants. The backend loads the snapshot and refuses; nothing here
// touches storage. The role literals match the schema's, so rows assign as-is.

export type SystemRole = "admin" | "organizer";
export type CompetitionRole = "competition_manager" | "reviewer";
export type TeamRole = "captain" | "member";

// A User's live grants, scoped to one Competition: `competitionRole` and
// `teamMember` belong to it, so `can` never compares Competition ids.
export type Grants = {
  systemRoles: readonly SystemRole[];
  competitionRole?: CompetitionRole;
  teamMember?: { teamId: string; role: TeamRole };
};

export const PERMISSIONS = [
  "createCompetition",
  "viewDraft",
  "manageCompetition",
  "review",
  "grantSystemRole",
  "viewEvidence",
  "captainTeam",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export type TeamTarget = { teamId: string };

// Team-scoped permissions take the Team they act on; the rest take nothing, so
// a missing target is a compile error rather than a silent false.
export type TargetArgs<P extends Permission> = P extends "review" | "viewEvidence" | "captainTeam"
  ? [target: TeamTarget]
  : [];

export function can<P extends Permission>(
  grants: Grants,
  permission: P,
  ...target: TargetArgs<P>
): boolean {
  if (grants.systemRoles.includes("admin")) return true;

  // Widened so the switch narrows; `TargetArgs` has already made the
  // team-scoped cases carry their Team.
  const p: Permission = permission;
  const { competitionRole, teamMember } = grants;
  switch (p) {
    case "createCompetition":
      return grants.systemRoles.includes("organizer");
    case "viewDraft":
    case "manageCompetition":
      return competitionRole === "competition_manager";
    case "review": {
      const [team] = target as TargetArgs<"review">;
      return competitionRole !== undefined && teamMember?.teamId !== team.teamId;
    }
    case "grantSystemRole":
      return false;
    case "viewEvidence": {
      const [team] = target as TargetArgs<"viewEvidence">;
      return teamMember?.teamId === team.teamId || competitionRole !== undefined;
    }
    case "captainTeam": {
      const [team] = target as TargetArgs<"captainTeam">;
      return teamMember?.teamId === team.teamId && teamMember.role === "captain";
    }
    default: {
      const unhandled: never = p;
      return unhandled;
    }
  }
}

// A caller's standing in one Competition: no live TeamMember row is a
// Spectator, otherwise the row's role names it.
export type Membership = "spectator" | "player" | "captain";

const MEMBERSHIP: Record<TeamRole, Membership> = { member: "player", captain: "captain" };

export function membershipOf(grants: Grants): Membership {
  return grants.teamMember === undefined ? "spectator" : MEMBERSHIP[grants.teamMember.role];
}
