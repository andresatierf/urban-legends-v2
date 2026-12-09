import { can } from "@urban-legends/domain";
import type { Id } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";
import { grantsFor, viewerId } from "./competitions";
import { refuse } from "./refusals";

/**
 * A Team on the Ledger's visibility rule, open to anyone, signed out included:
 * a draft's Team needs `viewDraft`, a soft-deleted one `manageCompetition`.
 * Anything else is `notFound`.
 */
export async function visibleTeam(ctx: QueryCtx, teamId: Id<"teams">) {
  const team = await ctx.db.get("teams", teamId);
  const competition = team === null ? null : await ctx.db.get("competitions", team.competitionId);
  if (team === null || competition === null) return refuse("notFound");
  const grants = await grantsFor(ctx, await viewerId(ctx), competition._id);
  if (competition.status === "draft" && !can(grants, "viewDraft")) return refuse("notFound");
  if (team.deletedAt !== undefined && !can(grants, "manageCompetition")) return refuse("notFound");
  return { team, competition };
}
