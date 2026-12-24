import { v } from "convex/values";

import type { Doc } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";
import { require } from "./authority";
import { query } from "./functions";
import { refuse } from "./refusals";
import { userIdentity } from "./users";

// A Competition's Configuration history, for its manager or an Admin at any
// status, an ended Competition included. Restoring a version is an ordinary
// `competitions.updateConfiguration` with that version's config.

async function summary(ctx: QueryCtx, row: Doc<"competitionConfigVersions">) {
  return {
    version: row.version,
    author: userIdentity(await ctx.db.get("users", row.createdBy)),
    createdAt: row._creationTime,
  };
}

// Every version, newest first.
export const list = query({
  args: { competitionId: v.id("competitions") },
  handler: async (ctx, { competitionId }) => {
    await require(ctx, "manageCompetition", { competitionId });
    const rows = await ctx.db
      .query("competitionConfigVersions")
      .withIndex("by_competition_and_version", (q) => q.eq("competitionId", competitionId))
      .order("desc")
      .collect();
    return Promise.all(rows.map((row) => summary(ctx, row)));
  },
});

export const get = query({
  args: { competitionId: v.id("competitions"), version: v.number() },
  handler: async (ctx, { competitionId, version }) => {
    await require(ctx, "manageCompetition", { competitionId });
    const row = await ctx.db
      .query("competitionConfigVersions")
      .withIndex("by_competition_and_version", (q) =>
        q.eq("competitionId", competitionId).eq("version", version),
      )
      .unique();
    if (row === null) return refuse("notFound");
    return { ...(await summary(ctx, row)), config: row.config };
  },
});
