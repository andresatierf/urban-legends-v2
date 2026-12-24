import {
  can,
  type Grants,
  membershipOf,
  type Permission,
  type TargetArgs,
  type TeamRole,
} from "@urban-legends/domain";

import type { Doc, Id } from "./_generated/dataModel";
import type { DatabaseReader, QueryCtx } from "./_generated/server";
import { liveRole } from "./competitionRoles";
import type { MaybeEvent } from "./functions";
import { refuse } from "./refusals";
import { requireUser } from "./users";

// The storage half of Authority: `can` in packages/domain holds the rules, this
// loads the snapshot they read and turns a false into a refusal.

// `Grants` with the Team as a Convex id, so `viewer` hands clients a usable
// `teamId`.
export type LoadedGrants = Grants & { teamMember?: { teamId: Id<"teams">; role: TeamRole } };

// Live rows only: a revoked role or an ended TeamMember stint grants nothing.
// A User holds a handful of rows per index, so they are collected and filtered
// here rather than with a query `.filter()`.
export async function loadGrants(
  db: DatabaseReader,
  userId: Id<"users">,
  competitionId?: Id<"competitions">,
): Promise<LoadedGrants> {
  const systemRoles = (
    await db
      .query("systemRoles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect()
  )
    .filter((row) => row.revokedAt === undefined)
    .map((row) => row.role);
  if (competitionId === undefined) return { systemRoles };

  const competitionRole = await liveRole(db, competitionId, userId);
  const teamMember = (
    await db
      .query("teamMembers")
      .withIndex("by_user_and_competition", (q) =>
        q.eq("userId", userId).eq("competitionId", competitionId),
      )
      .collect()
  ).find((row) => row.leftAt === undefined);

  return {
    systemRoles,
    ...(competitionRole !== undefined && { competitionRole: competitionRole.role }),
    ...(teamMember !== undefined && {
      teamMember: { teamId: teamMember.teamId, role: teamMember.role },
    }),
  };
}

// `loadGrants` for the call's own caller, recorded on its wide event.
export async function callerGrants(
  ctx: QueryCtx & MaybeEvent,
  userId: Id<"users">,
  competitionId?: Id<"competitions">,
): Promise<LoadedGrants> {
  const grants = await loadGrants(ctx.db, userId, competitionId);
  ctx.event?.set({
    system_roles: grants.systemRoles,
    ...(competitionId !== undefined && {
      competition_id: competitionId,
      competition_role: grants.competitionRole,
      membership: membershipOf(grants),
    }),
  });
  return grants;
}

type CompetitionScope = { competitionId: Id<"competitions"> };
type TeamScope = { teamId: Id<"teams"> };

// The backend's targets, typed per permission with Convex ids: Competition-wide
// permissions name the Competition, team-scoped ones the Team.
type RequireArgs<P extends Permission> = P extends "viewDraft" | "manageCompetition"
  ? [target: CompetitionScope]
  : P extends "review" | "viewEvidence" | "captainTeam"
    ? [target: TeamScope]
    : [];

async function resolveCompetition(
  db: DatabaseReader,
  scope: CompetitionScope | TeamScope,
): Promise<Doc<"competitions">> {
  const competitionId =
    "teamId" in scope ? (await db.get("teams", scope.teamId))?.competitionId : scope.competitionId;
  const competition =
    competitionId === undefined ? null : await db.get("competitions", competitionId);
  return competition ?? refuse("notFound");
}

// Resolves the caller and refuses unless they hold `permission` on the target.
// The session refusals come first. A draft the caller may not see is
// `notFound` for every permission that targets it, so `forbidden` never
// reveals that a draft exists. Fills in the wide event's caller and scope.
export async function require<P extends Permission>(
  ctx: QueryCtx & MaybeEvent,
  permission: P,
  ...target: RequireArgs<P>
): Promise<Doc<"users">> {
  const user = await requireUser(ctx);

  const [scope] = target as [] | [CompetitionScope | TeamScope];
  if (scope !== undefined && "teamId" in scope) ctx.event?.set({ team_id: scope.teamId });
  const competition = scope === undefined ? undefined : await resolveCompetition(ctx.db, scope);
  const grants = await callerGrants(ctx, user._id, competition?._id);

  if (competition?.status === "draft" && !can(grants, "viewDraft")) return refuse("notFound");
  // Only a Team reaches `can`: it takes no Competition, since the grants are
  // already scoped to one.
  const teamTarget = (scope !== undefined && "teamId" in scope ? [scope] : []) as TargetArgs<P>;
  if (!can(grants, permission, ...teamTarget)) return refuse("forbidden");

  return user;
}
