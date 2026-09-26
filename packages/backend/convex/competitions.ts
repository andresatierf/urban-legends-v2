import { can, membershipOf } from "@urban-legends/domain";
import { v } from "convex/values";

import type { Id } from "./_generated/dataModel";
import { query, type QueryCtx } from "./_generated/server";
import { type LoadedGrants, loadGrants } from "./authority";
import { getSession } from "./users";

// The Competition reads. Neither refuses: a caller who is not signed in, still
// provisioning or deleted reads as signed out, and a draft they may not see is
// absent rather than forbidden.

// Only a signed-in User is a viewer. A deleted one may still hold a live
// TeamMember row, so their grants are never loaded.
async function viewerId(ctx: QueryCtx): Promise<Id<"users"> | null> {
  const session = await getSession(ctx);
  return session.kind === "signedIn" ? session.user._id : null;
}

async function grantsFor(
  ctx: QueryCtx,
  userId: Id<"users"> | null,
  competitionId: Id<"competitions">,
): Promise<LoadedGrants> {
  return userId === null ? { systemRoles: [] } : loadGrants(ctx.db, userId, competitionId);
}

// Every Competition the caller may see, newest first, each with their standing
// in it. A draft is listed on the same `viewDraft` rule `require` uses.
export const listForViewer = query({
  args: {},
  handler: async (ctx) => {
    const userId = await viewerId(ctx);
    const systemRoles = userId === null ? [] : (await loadGrants(ctx.db, userId)).systemRoles;

    // A handful of Competitions: the full scan is fine.
    const competitions = [];
    for (const c of await ctx.db.query("competitions").order("desc").collect()) {
      const grants = await grantsFor(ctx, userId, c._id);
      if (c.status === "draft" && !can(grants, "viewDraft")) continue;

      const { teamMember, competitionRole } = grants;
      competitions.push({
        _id: c._id,
        name: c.name,
        status: c.status,
        registrationOpensAt: c.registrationOpensAt,
        registrationClosesAt: c.registrationClosesAt,
        startsAt: c.startsAt,
        endsAt: c.endsAt,
        timezone: c.config.timezone,
        membership: membershipOf(grants),
        ...(teamMember !== undefined && { teamId: teamMember.teamId }),
        ...(competitionRole !== undefined && { competitionRole }),
      });
    }
    return { systemRoles, competitions };
  },
});

// One Competition's public detail, or null when the id names nothing or a draft
// the caller may not see. Takes a string, so a garbage URL segment is null
// rather than an argument-validation error.
export const get = query({
  args: { competitionId: v.string() },
  handler: async (ctx, args) => {
    const competitionId = ctx.db.normalizeId("competitions", args.competitionId);
    const c = competitionId === null ? null : await ctx.db.get("competitions", competitionId);
    if (c === null) return null;

    if (c.status === "draft") {
      const grants = await grantsFor(ctx, await viewerId(ctx), c._id);
      if (!can(grants, "viewDraft")) return null;
    }

    return {
      _id: c._id,
      name: c.name,
      description: c.description,
      status: c.status,
      startsAt: c.startsAt,
      endsAt: c.endsAt,
      registrationOpensAt: c.registrationOpensAt,
      registrationClosesAt: c.registrationClosesAt,
      timezone: c.config.timezone,
    };
  },
});
