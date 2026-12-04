import { expect, test } from "@jest/globals";
import { components, internal } from "@urban-legends/backend/api";
import { testConvex } from "@urban-legends/backend/testing";
import { modules } from "@urban-legends/backend/testing/modules.jest";
import { PRESETS } from "@urban-legends/domain";

// testConvex registers the aggregate component through the Jest stand-in for
// its `/test` entry; this proves that stand-in loads and runs component code
// here. The raw ledger row stands in for a writer: the rebuild is what feeds it
// to the component.
test("the aggregate component runs under Jest", async () => {
  const t = testConvex(modules);
  const competitionId = await t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", {
      clerkUserId: "user_aggregate",
      clerkUpdatedAt: 1000,
      updatedAt: 1000,
    });
    const competitionId = await ctx.db.insert("competitions", {
      name: "Urban Legends",
      description: "The annual run.",
      status: "active",
      startsAt: 1_700_000_000_000,
      endsAt: 1_700_600_000_000,
      registrationOpensAt: 1_699_000_000_000,
      registrationClosesAt: 1_699_900_000_000,
      config: PRESETS["2026"].config,
      configVersion: 1,
      createdBy: userId,
      updatedAt: 1000,
    });
    const teamId = await ctx.db.insert("teams", {
      competitionId,
      name: "Night Owls",
      joinPolicy: "open",
      createdBy: userId,
      updatedAt: 1000,
    });
    await ctx.db.insert("ledger", {
      competitionId,
      teamId,
      userId,
      amount: 12,
      source: { kind: "adjustment", reason: "A bonus." },
      basis: {},
      occurredAt: 1_700_100_000_000,
      createdBy: userId,
    });
    return competitionId;
  });

  await t.mutation(internal.ledger.rebuildAggregate, { competitionId });

  const { sum } = await t.run((ctx) =>
    ctx.runQuery(components.aggregate.btree.aggregateBetween, { namespace: competitionId }),
  );
  expect(sum).toBe(12);
});
