import type { Id } from "../convex/_generated/dataModel";
import { writeAdjustment } from "../convex/ledger";
import type { TestBackend } from "./client";

// Seeds both apps' screen tests share: Ledger rows and Team history that no
// fixture writes.

/**
 * An Adjustment of `amount` on `teamId`, Team-wide or targeted at `userId`,
 * written through the ledger module so the Standings aggregate moves with it.
 * Its author is the Team's creator.
 */
export function seedAdjustment(
  t: TestBackend,
  teamId: Id<"teams">,
  amount: number,
  userId?: Id<"users">,
) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get(teamId);
    if (team === null) throw new Error(`no Team ${teamId}`);
    return writeAdjustment(ctx, {
      competitionId: team.competitionId,
      teamId,
      ...(userId !== undefined && { userId }),
      amount,
      reason: "Seeded adjustment.",
      createdBy: team.createdBy,
    });
  });
}

/** `teamId`'s total summed by hand from its raw ledger rows, independent of the aggregate. */
export function ledgerTotal(t: TestBackend, teamId: Id<"teams">) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get(teamId);
    if (team === null) throw new Error(`no Team ${teamId}`);
    const rows = await ctx.db
      .query("ledger")
      .withIndex("by_competition_and_team", (q) =>
        q.eq("competitionId", team.competitionId).eq("teamId", teamId),
      )
      .collect();
    return rows.reduce((total, row) => total + row.amount, 0);
  });
}

/** One ended stint for `userId` on `teamId`: a Member who has left it. */
export function seedEndedStint(t: TestBackend, teamId: Id<"teams">, userId: Id<"users">) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get(teamId);
    if (team === null) throw new Error(`no Team ${teamId}`);
    await ctx.db.insert("teamMembers", {
      teamId,
      userId,
      competitionId: team.competitionId,
      role: "member",
      joinedAt: 900,
      leftAt: 950,
      createdBy: team.createdBy,
      updatedAt: 1000,
    });
  });
}
