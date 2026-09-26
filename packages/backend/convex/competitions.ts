import {
  BLANK_CONFIGURATION,
  can,
  DEFAULT_TIMEZONE,
  isTimezone,
  membershipOf,
} from "@urban-legends/domain";
import { v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { type LoadedGrants, loadGrants, require } from "./authority";
import { PRESETS } from "./presets";
import { refuse } from "./refusals";
import { getSession } from "./users";

// The Competition reads and writes. The reads never refuse: a caller who is not
// signed in, still provisioning or deleted reads as signed out, and a draft they
// may not see is absent rather than forbidden.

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

type Status = Doc<"competitions">["status"];

const HOME_RANK: Record<Status, number> = { active: 0, registration: 1, ended: 2, draft: 3 };

// Home order: active, then registration, each soonest start first; then ended,
// latest end first; then drafts, newest created first.
function homeOrder(a: Doc<"competitions">, b: Doc<"competitions">): number {
  const byRank = HOME_RANK[a.status] - HOME_RANK[b.status];
  if (byRank !== 0) return byRank;
  switch (a.status) {
    case "active":
    case "registration":
      return a.startsAt - b.startsAt;
    case "ended":
      return b.endsAt - a.endsAt;
    case "draft":
      return b._creationTime - a._creationTime;
  }
}

// Every Competition the caller may see, in home order, each with their standing
// in it. A draft is listed on the same `viewDraft` rule `require` uses.
export const listForViewer = query({
  args: {},
  handler: async (ctx) => {
    const userId = await viewerId(ctx);
    const systemRoles = userId === null ? [] : (await loadGrants(ctx.db, userId)).systemRoles;

    // A handful of Competitions: the full scan is fine.
    const competitions = [];
    const all = (await ctx.db.query("competitions").collect()).sort(homeOrder);
    for (const c of all) {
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

// Creates a draft Competition from a Preset or Blank, with version 1 of its
// Configuration, and makes the creator its Competition manager. Presets and the
// Blank Configuration are proven valid by the domain tests, so
// `configurationIssues` does not run here.
export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    start: v.union(
      v.object({ preset: v.union(v.literal("2025"), v.literal("2026")) }),
      v.object({ blank: v.literal(true) }),
    ),
    registrationOpensAt: v.number(),
    registrationClosesAt: v.number(),
    startsAt: v.number(),
    endsAt: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await require(ctx, "createCompetition");
    const { start, registrationOpensAt, registrationClosesAt, startsAt, endsAt } = args;

    // Negated, so a NaN date is refused too.
    if (!(registrationOpensAt < registrationClosesAt) || !(startsAt < endsAt)) {
      return refuse("invalidDates");
    }

    // Clients refuse a blank name before sending, so there is no Refusal code
    // for it.
    const name = args.name.trim();
    if (name === "") throw new Error("A Competition needs a name.");

    // Unique across every status, ignoring case and surrounding spaces. A
    // handful of Competitions: the full scan is fine.
    const taken = (await ctx.db.query("competitions").collect()).some(
      (c) => c.name.trim().toLowerCase() === name.toLowerCase(),
    );
    if (taken) return refuse("nameTaken");

    // A legacy alias on the User would make a Blank Configuration with issues.
    const config =
      "preset" in start
        ? PRESETS[start.preset].config
        : BLANK_CONFIGURATION(
            user.timezone !== undefined && isTimezone(user.timezone)
              ? user.timezone
              : DEFAULT_TIMEZONE,
          );

    const now = Date.now();
    const competitionId = await ctx.db.insert("competitions", {
      name,
      description: args.description,
      status: "draft",
      registrationOpensAt,
      registrationClosesAt,
      startsAt,
      endsAt,
      ...("preset" in start && { presetKey: start.preset }),
      config,
      configVersion: 1,
      createdBy: user._id,
      updatedAt: now,
    });
    await ctx.db.insert("competitionConfigVersions", {
      competitionId,
      version: 1,
      config,
      createdBy: user._id,
    });
    await ctx.db.insert("competitionRoles", {
      userId: user._id,
      competitionId,
      role: "competition_manager",
      createdBy: user._id,
      updatedAt: now,
    });
    return competitionId;
  },
});
