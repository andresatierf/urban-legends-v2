import {
  BLANK_CONFIGURATION,
  can,
  configurationIssues,
  DEFAULT_TIMEZONE,
  isTimezone,
  membershipOf,
  nextLifecycleStep,
} from "@urban-legends/domain";
import { v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import {
  type DatabaseReader,
  mutation,
  type MutationCtx,
  query,
  type QueryCtx,
} from "./_generated/server";
import { type LoadedGrants, loadGrants, require } from "./authority";
import { configValidator } from "./competitionConfig";
import { notify } from "./notifications";
import { PRESETS } from "./presets";
import { refuse } from "./refusals";
import { rankedTeams } from "./standings";
import { getSession } from "./users";

// The Competition reads and writes. The reads never refuse: a caller who is not
// signed in, still provisioning or deleted reads as signed out, and a draft they
// may not see is absent rather than forbidden.

// Only a signed-in User is a viewer. A deleted one may still hold a live
// TeamMember row, so their grants are never loaded.
export async function viewerId(ctx: QueryCtx): Promise<Id<"users"> | null> {
  const session = await getSession(ctx);
  return session.kind === "signedIn" ? session.user._id : null;
}

export async function grantsFor(
  ctx: QueryCtx,
  userId: Id<"users"> | null,
  competitionId: Id<"competitions">,
): Promise<LoadedGrants> {
  return userId === null ? { systemRoles: [] } : loadGrants(ctx.db, userId, competitionId);
}

// A Team as the viewer may see it, with its Competition and the viewer's grants:
// a draft's Team needs `viewDraft`, a soft-deleted one `manageCompetition`.
// Anything else reads as absent.
export async function visibleTeam(ctx: QueryCtx, teamId: Id<"teams">) {
  const team = await ctx.db.get("teams", teamId);
  const competition = team === null ? null : await ctx.db.get("competitions", team.competitionId);
  if (team === null || competition === null) return refuse("notFound");
  const grants = await grantsFor(ctx, await viewerId(ctx), competition._id);
  if (competition.status === "draft" && !can(grants, "viewDraft")) return refuse("notFound");
  if (team.deletedAt !== undefined && !can(grants, "manageCompetition")) return refuse("notFound");
  return { team, competition, grants };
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
      // Provenance and display only.
      ...(c.presetKey !== undefined && { presetKey: c.presetKey }),
    };
  },
});

type Dates = Pick<
  Doc<"competitions">,
  "registrationOpensAt" | "registrationClosesAt" | "startsAt" | "endsAt"
>;

// Negated, so a NaN date is refused too.
function checkDates({ registrationOpensAt, registrationClosesAt, startsAt, endsAt }: Dates) {
  if (!(registrationOpensAt < registrationClosesAt) || !(startsAt < endsAt)) {
    refuse("invalidDates");
  }
}

// The trimmed name, unless it is blank or another Competition holds it.
// `excludeId` is the Competition being renamed, which may keep its own name.
async function validatedName(
  ctx: QueryCtx,
  rawName: string,
  excludeId?: Id<"competitions">,
): Promise<string> {
  // Clients refuse a blank name before sending, so there is no Refusal code
  // for it.
  const name = rawName.trim();
  if (name === "") throw new Error("A Competition needs a name.");

  // Unique across every status, ignoring case and surrounding spaces. A
  // handful of Competitions: the full scan is fine.
  const taken = (await ctx.db.query("competitions").collect()).some(
    (c) => c._id !== excludeId && c.name.trim().toLowerCase() === name.toLowerCase(),
  );
  if (taken) refuse("nameTaken");
  return name;
}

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

    checkDates(args);
    const name = await validatedName(ctx, args.name);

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

// Every write to a Competition's setup: its manager or an Admin, and never once
// it has ended. Role grants do not come through here.
export async function requireWritable(ctx: QueryCtx, competitionId: Id<"competitions">) {
  const user = await require(ctx, "manageCompetition", { competitionId });
  const competition = await ctx.db.get("competitions", competitionId);
  if (competition === null) return refuse("notFound");
  if (competition.status === "ended") return refuse("competitionEnded");
  return { user, competition };
}

// A Competition's Teams, soft-deleted ones left out.
export async function liveTeams(db: DatabaseReader, competitionId: Id<"competitions">) {
  return (
    await db
      .query("teams")
      .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
      .collect()
  ).filter((team) => team.deletedAt === undefined);
}

// A Competition's live Teams, each with its live TeamMembers. `teamMembers` has
// no Competition index, and a Competition holds tens of Teams, so it is one
// roster read per Team.
export async function liveTeamsWithRosters(db: DatabaseReader, competitionId: Id<"competitions">) {
  const teams = await liveTeams(db, competitionId);
  return Promise.all(
    teams.map(async (team) => ({
      team,
      members: (
        await db
          .query("teamMembers")
          .withIndex("by_team", (q) => q.eq("teamId", team._id))
          .collect()
      ).filter((member) => member.leftAt === undefined),
    })),
  );
}

// Edits the name, description and four published dates, with `create`'s rules.
export const updateDetails = mutation({
  args: {
    competitionId: v.id("competitions"),
    name: v.string(),
    description: v.string(),
    registrationOpensAt: v.number(),
    registrationClosesAt: v.number(),
    startsAt: v.number(),
    endsAt: v.number(),
  },
  handler: async (ctx, args) => {
    const { competitionId, name: rawName, ...details } = args;
    await requireWritable(ctx, competitionId);

    checkDates(details);
    const name = await validatedName(ctx, rawName, competitionId);

    await ctx.db.patch(competitionId, { name, ...details, updatedAt: Date.now() });
  },
});

// Structural equality over Convex values: arrays in order, since Tiers are
// ordered, and objects by their key sets, since a client-built config's key
// order need not match the stored one's.
function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((item, i) => sameValue(item, b[i]))
    );
  }
  const aRecord = a as Record<string, unknown>;
  const bRecord = b as Record<string, unknown>;
  const keys = Object.keys(aRecord);
  return (
    keys.length === Object.keys(bRecord).length &&
    keys.every((key) => key in bRecord && sameValue(aRecord[key], bRecord[key]))
  );
}

const LIVE_ENTRY_STATUSES = ["incomplete", "pending", "approved", "rejected"] as const;

// Replaces the Configuration as the next version, from the `expectedVersion`
// the client loaded, and returns the version the Competition holds afterwards.
// A save that deep-equals the current Configuration writes nothing and returns
// the unchanged version, but only once every check has passed, so a stale one
// still conflicts.
export const updateConfiguration = mutation({
  args: {
    competitionId: v.id("competitions"),
    expectedVersion: v.number(),
    config: configValidator,
  },
  handler: async (ctx, { competitionId, expectedVersion, config }) => {
    const { user, competition } = await requireWritable(ctx, competitionId);

    if (expectedVersion !== competition.configVersion) {
      refuse({ code: "configurationConflict", currentVersion: competition.configVersion });
    }
    const issues = configurationIssues(config);
    if (issues.length > 0) refuse({ code: "invalidConfiguration", issues });
    if (config.timezone !== competition.config.timezone && competition.status !== "draft") {
      refuse("timezoneLocked");
    }

    // A deleted Entry keeps its tier but no longer holds it.
    const keptKeys = new Set(config.scoring.tiers.map((tier) => tier.key));
    const removedKeys = new Set(
      competition.config.scoring.tiers.map((tier) => tier.key).filter((key) => !keptKeys.has(key)),
    );
    if (removedKeys.size > 0) {
      for (const status of LIVE_ENTRY_STATUSES) {
        const entries = await ctx.db
          .query("entries")
          .withIndex("by_competition_and_status", (q) =>
            q.eq("competitionId", competitionId).eq("status", status),
          )
          .collect();
        if (entries.some((entry) => removedKeys.has(entry.tier))) refuse("tierInUse");
      }
    }

    if (sameValue(config, competition.config)) return competition.configVersion;

    const version = competition.configVersion + 1;
    await ctx.db.patch(competitionId, { config, configVersion: version, updatedAt: Date.now() });
    await ctx.db.insert("competitionConfigVersions", {
      competitionId,
      version,
      config,
      createdBy: user._id,
    });
    return version;
  },
});

const transitionArgs = {
  competitionId: v.id("competitions"),
  // The status the caller saw, so a stale screen cannot move it twice.
  from: v.union(
    v.literal("draft"),
    v.literal("registration"),
    v.literal("active"),
    v.literal("ended"),
  ),
};

// One step up the lifecycle: `from` must be the stored status and `to` its
// only next step. The lifecycle never moves backwards.
async function transition(
  ctx: MutationCtx,
  { competitionId, from }: { competitionId: Id<"competitions">; from: Status },
  to: Status,
) {
  const { user, competition } = await requireWritable(ctx, competitionId);
  if (competition.status !== from || nextLifecycleStep(from) !== to) {
    refuse("invalidTransition");
  }
  const now = Date.now();
  await ctx.db.patch(competitionId, { status: to, updatedAt: now });
  return { user, now };
}

export const openRegistration = mutation({
  args: transitionArgs,
  handler: async (ctx, args) => {
    await transition(ctx, args, "registration");
  },
});

// Registration closes: every pending join request and invite is cancelled by
// the system, silently, and every live TeamMember hears the Competition began.
export const start = mutation({
  args: transitionArgs,
  handler: async (ctx, args) => {
    const { competitionId } = args;
    const { user, now } = await transition(ctx, args, "active");

    const pending = await ctx.db
      .query("joinRequests")
      .withIndex("by_competition_and_status", (q) =>
        q.eq("competitionId", competitionId).eq("status", "pending"),
      )
      .collect();
    // `respondedAt` and `respondedBy` stay absent on a system resolution.
    for (const row of pending) {
      await ctx.db.patch(row._id, {
        status: "cancelled",
        resolutionReason: "registrationClosed",
        updatedAt: now,
      });
    }

    const rosters = await liveTeamsWithRosters(ctx.db, competitionId);
    await notify(ctx, {
      competitionId,
      actorId: user._id,
      recipients: rosters.flatMap(({ members }) => members.map((member) => member.userId)),
      event: { kind: "competitionStarted" },
    });
  },
});

// The Competition ends: every live TeamMember hears their Team's final rank and total.
export const end = mutation({
  args: transitionArgs,
  handler: async (ctx, args) => {
    const { competitionId } = args;
    const { user } = await transition(ctx, args, "ended");

    const ranked = await rankedTeams(ctx, competitionId);
    const rosters = await liveTeamsWithRosters(ctx.db, competitionId);
    for (const { team, members } of rosters) {
      const row = ranked.find((standing) => standing.teamId === team._id)!;
      await notify(ctx, {
        competitionId,
        actorId: user._id,
        recipients: members.map((member) => member.userId),
        event: { kind: "competitionEnded", teamId: team._id, rank: row.rank, teamTotal: row.total },
      });
    }
  },
});

// What a manager may want settled before the next step. Advisory only: no
// transition checks any of it.
export const lifecycleWarnings = query({
  args: { competitionId: v.id("competitions") },
  handler: async (ctx, { competitionId }) => {
    await require(ctx, "manageCompetition", { competitionId });
    const competition = await ctx.db.get("competitions", competitionId);
    if (competition === null) return refuse("notFound");

    const { min } = competition.config.teamSize;
    const teamsBelowMinimum = (await liveTeamsWithRosters(ctx.db, competitionId))
      .filter(({ members }) => members.length < min)
      .map(({ team, members }) => ({
        teamId: team._id,
        name: team.name,
        memberCount: members.length,
      }));

    const pendingEntries = await ctx.db
      .query("entries")
      .withIndex("by_competition_and_status", (q) =>
        q.eq("competitionId", competitionId).eq("status", "pending"),
      )
      .collect();
    const pendingMissionClaims = await ctx.db
      .query("missionClaims")
      .withIndex("by_competition_and_status", (q) =>
        q.eq("competitionId", competitionId).eq("status", "pending"),
      )
      .collect();

    return {
      teamsBelowMinimum,
      pendingEntries: pendingEntries.length,
      pendingMissionClaims: pendingMissionClaims.length,
    };
  },
});
