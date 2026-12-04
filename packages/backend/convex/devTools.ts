import { v } from "convex/values";

import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalAction, internalMutation, type MutationCtx } from "./_generated/server";
import { postAdjustmentAs, reverseAdjustmentAs } from "./ledger";
import { refuse } from "./refusals";
import { fixtureClerkUserId, type PresetKey, writeSeasonFixture } from "./seasonFixtures";
import { findByClerkUserId } from "./users";

// Tools that write or wipe a whole deployment's data, for a dev deployment only.

/**
 * Refuses `forbidden` unless the deployment has opted in with
 * `ALLOW_DESTRUCTIVE_DEV_TOOLS=true`, exactly. Read on every call, so a
 * `convex env set` (or a test's `vi.stubEnv`) takes effect without a redeploy.
 */
export function requireDestructiveDevTools(): void {
  if (process.env.ALLOW_DESTRUCTIVE_DEV_TOOLS !== "true") refuse("forbidden");
}

// The blobs one season fixture writes: an Evidence row per roster member (two)
// plus one pending upload. seedSeason refuses a pool of any other size, so a
// fixture change that moves this number fails loudly.
export const SEASON_FIXTURE_FILES = 3;

const PRESET_KEYS: PresetKey[] = ["2025", "2026"];

// Adjustments on the fixture's Team through the same code as the real
// mutations, so they are validated and notify: a Team-wide bonus, a penalty on
// the Captain, a bonus for the member, and a Team-wide penalty the creator then
// reverses. The creator is the fixture's competition_manager.
async function postSeedAdjustments(ctx: MutationCtx, presetKey: PresetKey, teamId: Id<"teams">) {
  const team = await ctx.db.get("teams", teamId);
  if (team === null) throw new Error("the season fixture's Team is missing");
  const handle = async (name: string) => {
    const user = await findByClerkUserId(ctx.db, fixtureClerkUserId(presetKey, name));
    if (user === null) throw new Error(`the season fixture wrote no ${name}`);
    return user._id;
  };
  const creatorId = await handle("creator");
  const captainId = await handle("captain");
  const memberId = await handle("member");

  const post = (amount: number, reason: string, userId?: Id<"users">) =>
    postAdjustmentAs(ctx, creatorId, {
      team,
      amount,
      reason,
      ...(userId !== undefined && { userId }),
    });
  await post(15, "Seed: bonus for the whole Team's photo series.");
  await post(-3, "Seed: late check-in.", captainId);
  await post(8, "Seed: bonus for spotting a rare legend.", memberId);
  const penaltyId = await post(-20, "Seed: penalty for a disputed entry.");
  const penalty = await ctx.db.get("ledger", penaltyId);
  await reverseAdjustmentAs(ctx, creatorId, {
    row: penalty!,
    reason: "Seed: the dispute was settled in the Team's favour.",
  });
}

// Writes one Preset's season from blobs the calling action already stored, since
// a mutation cannot store one. Skips a Preset whose creator already exists: a
// second copy would break `users.by_clerk_user_id`'s `.unique()`.
export const seedSeason = internalMutation({
  args: {
    presetKey: v.union(v.literal("2025"), v.literal("2026")),
    storageIds: v.array(v.id("_storage")),
  },
  handler: async (ctx, { presetKey, storageIds }): Promise<"seeded" | "skipped"> => {
    requireDestructiveDevTools();

    const creator = await findByClerkUserId(ctx.db, fixtureClerkUserId(presetKey, "creator"));
    if (creator !== null) return "skipped";

    const pool = [...storageIds];
    const { rows } = await writeSeasonFixture(ctx, presetKey, async () => {
      const storageId = pool.shift();
      if (storageId === undefined) {
        throw new Error(`the season fixture wants more than ${storageIds.length} files`);
      }
      return storageId;
    });
    if (pool.length > 0) {
      throw new Error(
        `the season fixture left ${pool.length} of ${storageIds.length} files unused`,
      );
    }

    const teamRow = rows.find((row) => row.table === "teams");
    if (teamRow === undefined) throw new Error("the season fixture wrote no Team");
    await postSeedAdjustments(ctx, presetKey, teamRow.id);

    return "seeded";
  },
});

// `bun run seed`: loads both Presets' seasons into this deployment. The guard
// runs before any blob is stored, so a refused run leaves nothing behind.
export const seed = internalAction({
  args: {},
  handler: async (ctx): Promise<{ seeded: PresetKey[]; skipped: PresetKey[] }> => {
    requireDestructiveDevTools();

    const seeded: PresetKey[] = [];
    const skipped: PresetKey[] = [];
    for (const presetKey of PRESET_KEYS) {
      const storageIds: Id<"_storage">[] = [];
      for (let file = 0; file < SEASON_FIXTURE_FILES; file++) {
        storageIds.push(await ctx.storage.store(new Blob(["seed"])));
      }

      const outcome = await ctx.runMutation(internal.devTools.seedSeason, {
        presetKey,
        storageIds,
      });
      if (outcome === "seeded") {
        seeded.push(presetKey);
      } else {
        // Nothing points at the blobs of a skipped Preset.
        await Promise.all(storageIds.map((storageId) => ctx.storage.delete(storageId)));
        skipped.push(presetKey);
      }
    }

    return { seeded, skipped };
  },
});
