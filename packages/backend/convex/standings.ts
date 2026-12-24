import {
  can,
  cumulativeByDay,
  dayKey,
  dayKeysBetween,
  type DeletedUser,
  rankStandings,
} from "@urban-legends/domain";
import { v } from "convex/values";

import type { Id } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";
import { grantsFor, liveTeams, viewerId } from "./competitions";
import { query } from "./functions";
import { ledgerAggregate } from "./ledger";
import { refuse } from "./refusals";
import { userIdentity } from "./users";
import { visibleTeam } from "./visibleTeam";

// The Standings reads. Every total comes from the Standings aggregate, read
// inside the query so the result is reactive to each ledger write; nothing is
// cached or stored (docs/storage-schema.md §Aggregates). Like the Team reads
// these refuse: a Competition or Team the caller may not see is `notFound`.

/**
 * A Competition's live Teams, each with its total, in Standings order. A
 * soft-deleted Team keeps its ledger rows but is left out, so the ranks close
 * up. Shared with the competitionEnded notification.
 */
export async function rankedTeams(ctx: QueryCtx, competitionId: Id<"competitions">) {
  const teams = await liveTeams(ctx.db, competitionId);
  const totals =
    teams.length === 0
      ? []
      : await ledgerAggregate.sumBatch(
          ctx,
          teams.map((team) => ({ namespace: competitionId, bounds: { prefix: [team._id] } })),
        );

  return rankStandings(
    teams.map((team, index) => ({ teamId: team._id, name: team.name, total: totals[index]! })),
  );
}

// A Competition whose Standings the caller may see: anyone, signed in or not,
// once it is past draft; a draft only with `viewDraft`. Otherwise `notFound`.
async function standingsCompetition(ctx: QueryCtx, competitionId: Id<"competitions">) {
  const grants = await grantsFor(ctx, await viewerId(ctx), competitionId);
  const competition = await ctx.db.get("competitions", competitionId);
  if (competition === null) return refuse("notFound");
  if (competition.status === "draft" && !can(grants, "viewDraft")) return refuse("notFound");
  return competition;
}

// A Competition's Standings. `final` once it has ended.
export const forCompetition = query({
  args: { competitionId: v.id("competitions") },
  handler: async (ctx, { competitionId }) => {
    const competition = await standingsCompetition(ctx, competitionId);
    return { final: competition.status === "ended", rows: await rankedTeams(ctx, competitionId) };
  },
});

/**
 * Each live Team's cumulative points at the end of every calendar day of the
 * Competition, in its timezone: from the day of `startsAt` to whichever comes
 * first of `today` and the day of `endsAt`. A row counts on the day of its
 * `occurredAt`, so a Reversal lowers the line from the reversed row's day. A row
 * outside those days counts from the first or on the last, so each series ends
 * on its Team's Standings total. Series come in Standings order. `ledgerEmpty`
 * says the Competition's Ledger has no rows at all, which zero totals alone
 * cannot tell apart from rows that net to zero.
 *
 * `today` is the caller's current day key ("YYYY-MM-DD") in the Competition's
 * timezone. It is an argument, not `Date.now()`, because Convex re-runs a query
 * when the data it read changes, not when time passes: the client moves it on
 * at midnight and the axis follows with no Ledger write. It is only compared
 * with day keys, so a bad value can shorten the axis but never stretch it past
 * `endsAt` or change a total.
 *
 * Every live Team's rows are read in full through `by_competition_and_team`.
 * Like `ledger.listForCompetition`, past ~16k rows this passes Convex's
 * per-query limits; the planned fix is a second aggregate sorted by Team and
 * `occurredAt`, answering one range sum per Team and day.
 */
export const history = query({
  args: { competitionId: v.id("competitions"), today: v.string() },
  handler: async (ctx, { competitionId, today }) => {
    const competition = await standingsCompetition(ctx, competitionId);
    const { timezone } = competition.config;
    const lastDay = dayKey(competition.endsAt, timezone);
    const days = dayKeysBetween(
      dayKey(competition.startsAt, timezone),
      today < lastDay ? today : lastDay,
    );
    const series = await Promise.all(
      (await rankedTeams(ctx, competitionId)).map(async ({ teamId, name }) => {
        const rows = await ctx.db
          .query("ledger")
          .withIndex("by_competition_and_team", (q) =>
            q.eq("competitionId", competitionId).eq("teamId", teamId),
          )
          .collect();
        return { teamId, name, totals: cumulativeByDay(rows, days, timezone) };
      }),
    );
    const anyRow = await ctx.db
      .query("ledger")
      .withIndex("by_competition_and_team", (q) => q.eq("competitionId", competitionId))
      .first();
    return { days, series, ledgerEmpty: anyRow === null };
  },
});

type Person = { userId: Id<"users">; user: DeletedUser | { displayName: string }; total: number };

// Most points first, then by display name ignoring case. A Deleted User comes
// after the named at an equal total, and Deleted Users by id.
function byPoints(a: Person, b: Person): number {
  const byName =
    "deleted" in a.user || "deleted" in b.user
      ? Number("deleted" in a.user) - Number("deleted" in b.user)
      : a.user.displayName.toLowerCase().localeCompare(b.user.displayName.toLowerCase());
  return b.total - a.total || byName || (a.userId < b.userId ? -1 : a.userId > b.userId ? 1 : 0);
}

// One Team's total, split into its Team-level awards and each person's points:
// its live members with their role, and the Users who have left with points
// still on it. A User who left and rejoined is a member. A soft-deleted Team is
// seen only by its Competition's manager and an Admin, and has no `rank`.
export const forTeam = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    const { competition } = await visibleTeam(ctx, teamId);

    const stints = await ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect();
    const live = stints.filter((stint) => stint.leftAt === undefined);
    const liveIds = new Set(live.map((stint) => stint.userId));
    const formerIds = [...new Set(stints.map((stint) => stint.userId))].filter(
      (userId) => !liveIds.has(userId),
    );

    // One batch, read back by index: the Team, its Team-level rows, then each
    // live stint and each former member in the order listed here.
    const people = [...live.map((stint) => stint.userId), ...formerIds];
    const [total, teamAwards, ...personal] = await ledgerAggregate.sumBatch(ctx, [
      { namespace: competition._id, bounds: { prefix: [teamId] } },
      { namespace: competition._id, bounds: { prefix: [teamId, ""] } },
      ...people.map((userId) => ({
        namespace: competition._id,
        bounds: { prefix: [teamId, userId] as [Id<"teams">, string] },
      })),
    ]);
    const person = async (userId: Id<"users">, index: number) => ({
      userId,
      user: userIdentity(await ctx.db.get("users", userId)),
      total: personal[index]!,
    });

    const members = await Promise.all(
      live.map(async (stint, index) => ({
        ...(await person(stint.userId, index)),
        role: stint.role,
      })),
    );
    const formerMembers = (
      await Promise.all(formerIds.map((userId, index) => person(userId, live.length + index)))
    ).filter((former) => former.total !== 0);
    const rank = (await rankedTeams(ctx, competition._id)).find(
      (row) => row.teamId === teamId,
    )?.rank;

    return {
      total: total!,
      teamAwards: teamAwards!,
      members: members.sort(byPoints),
      formerMembers: formerMembers.sort(byPoints),
      ...(rank !== undefined && { rank }),
    };
  },
});
