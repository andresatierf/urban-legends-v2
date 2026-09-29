import type { TableNames } from "./_generated/dataModel";
import { internalMutation } from "./_generated/server";
import { requireDestructiveDevTools } from "./devTools";
import { ledgerAggregate } from "./ledger";
import schema from "./schema";

// Tools for the E2E harness's own local deployment (apps/web/e2e). Never run
// them against a shared deployment.

const TABLE_NAMES = Object.keys(schema.tables) as TableNames[];

// `convex run testing:clearAll`: deletes every row of every table, then empties
// the Standings aggregate those ledger rows fed, so each E2E run starts from an
// empty deployment. Stored files are left alone.
export const clearAll = internalMutation({
  args: {},
  handler: async (ctx) => {
    requireDestructiveDevTools();

    for (const table of TABLE_NAMES) {
      for (const row of await ctx.db.query(table).collect()) {
        await ctx.db.delete(row._id);
      }
    }
    await ledgerAggregate.clearAll(ctx);
  },
});
