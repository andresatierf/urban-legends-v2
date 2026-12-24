import { v } from "convex/values";

import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { internalAction, internalMutation, type ObservedMutationCtx } from "./functions";
import { postAdjustmentAs, reverseAdjustmentAs } from "./ledger";
import { approveMissionClaim } from "./missionClaims";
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

// The blobs one Preset's seed writes: the fixture's Evidence row per roster
// member (two) and one pending upload, then one Evidence row on each of
// seedEntries' pending, incomplete and rejected Entries (three); 2026 adds
// seedMissions' Evidence on its pending (two), approved and rejected (one
// each) claims. seedSeason refuses a pool of any other size, so a change that
// moves these numbers fails loudly.
export const SEASON_FIXTURE_FILES: Record<PresetKey, number> = { "2025": 6, "2026": 10 };

const PRESET_KEYS: PresetKey[] = ["2025", "2026"];

// A 1×1 grey PNG: every seeded blob is a placeholder image the Evidence viewer
// can show.
const PLACEHOLDER_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGPo6uoCAANAAZ/jRRJXAAAAAElFTkSuQmCC";

function placeholderImage() {
  return new Blob([Uint8Array.from(atob(PLACEHOLDER_PNG), (c) => c.charCodeAt(0))], {
    type: "image/png",
  });
}

// The fixture Team's Competition and the Users who play its parts.
async function fixtureCast(ctx: MutationCtx, presetKey: PresetKey, teamId: Id<"teams">) {
  const team = (await ctx.db.get("teams", teamId))!;
  const competition = (await ctx.db.get("competitions", team.competitionId))!;
  const handle = async (name: string) =>
    (await findByClerkUserId(ctx.db, fixtureClerkUserId(presetKey, name)))!._id;
  return {
    competition,
    creatorId: await handle("creator"),
    captainId: await handle("captain"),
    memberId: await handle("member"),
  };
}

// Beside the fixture's approved Entry, one Entry in each other status on the
// fixture's Team, each on its own day so no Cap is broken: a pending solo one
// by the Captain, an incomplete one waiting on the member, one the creator
// rejected, and one the Captain deleted. Written directly, as the fixture is:
// the Entry mutations need a session and today's date inside the window.
async function seedEntries(
  ctx: MutationCtx,
  presetKey: PresetKey,
  teamId: Id<"teams">,
  newStorageId: () => Promise<Id<"_storage">>,
) {
  const { competition, creatorId, captainId, memberId } = await fixtureCast(ctx, presetKey, teamId);
  const tier = competition.config.scoring.tiers[0]!.key;
  const day = (date: number) => Date.UTC(Number(presetKey), 8, date, 7);

  const write = async (
    occurredAt: number,
    roster: { userId: Id<"users">; fulfilled: boolean }[],
    entry: Partial<Doc<"entries">> & Pick<Doc<"entries">, "status" | "description">,
  ) => {
    const createdBy = roster[0]!.userId;
    const updatedAt = occurredAt + 60 * 60 * 1000;
    const entryId = await ctx.db.insert("entries", {
      teamId,
      competitionId: competition._id,
      tier,
      occurredAt,
      createdBy,
      updatedAt,
      ...entry,
    });
    for (const { userId, fulfilled } of roster) {
      const participationId = await ctx.db.insert("participations", {
        entryId,
        userId,
        teamId,
        competitionId: competition._id,
        ...(fulfilled && { fulfilledAt: updatedAt }),
        createdBy,
        updatedAt,
      });
      // A deleted Entry's Evidence is gone with it.
      if (fulfilled && entry.status !== "deleted") {
        await ctx.db.insert("evidence", {
          owner: { kind: "participation", participationId },
          competitionId: competition._id,
          kind: "image",
          storageId: await newStorageId(),
          createdBy: userId,
          updatedAt,
        });
      }
    }
  };

  await write(day(17), [{ userId: captainId, fulfilled: true }], {
    status: "pending",
    description: "Seed: night loop around the castle.",
  });
  await write(
    day(18),
    [
      { userId: captainId, fulfilled: true },
      { userId: memberId, fulfilled: false },
    ],
    { status: "incomplete", description: "Seed: hill repeats, waiting on the member's photo." },
  );
  await write(day(19), [{ userId: memberId, fulfilled: true }], {
    status: "rejected",
    description: "Seed: a treadmill session.",
    rejectionReason: "Seed: the photo shows a treadmill, not the city.",
    reviewedAt: day(20),
    reviewedBy: creatorId,
  });
  await write(day(22), [{ userId: captainId, fulfilled: false }], {
    status: "deleted",
    description: "Seed: recorded by mistake.",
    deletedAt: day(22) + 60 * 60 * 1000,
    deletedBy: captainId,
  });
}

// Six placeholder Missions beside the fixture's own, one completion per Team,
// two in each status, and claims on the fixture's Team in every status: a
// pending claim, a Team claim approved and a reviewer-recorded one (both
// through the shared approve helper, so they score and notify), a rejected
// claim and a withdrawn one. The real 2026 Missions are authored data.
async function seedMissions(
  ctx: ObservedMutationCtx,
  presetKey: PresetKey,
  teamId: Id<"teams">,
  newStorageId: () => Promise<Id<"_storage">>,
) {
  const { competition, creatorId, captainId, memberId } = await fixtureCast(ctx, presetKey, teamId);
  const linkable = (
    await ctx.db
      .query("entries")
      .withIndex("by_team_and_occurredAt", (q) => q.eq("teamId", teamId))
      .collect()
  ).filter((entry) => entry.status === "pending" || entry.status === "approved");

  const mission = (title: string, status: Doc<"missions">["status"], points: number) =>
    ctx.db.insert("missions", {
      competitionId: competition._id,
      title: `Seed: ${title}`,
      description: `Seed: a placeholder criterion for "${title}".`,
      startsAt: competition.startsAt,
      endsAt: competition.endsAt,
      points,
      maxCompletionsPerTeam: 1,
      status,
      createdBy: creatorId,
      updatedAt: competition.startsAt,
    });
  const claim = async (
    missionId: Id<"missions">,
    fields: Pick<Doc<"missionClaims">, "status" | "initiator" | "createdBy"> &
      Partial<Doc<"missionClaims">>,
    evidence = 0,
  ) => {
    const claimId = await ctx.db.insert("missionClaims", {
      missionId,
      teamId,
      competitionId: competition._id,
      linkedEntryIds: [],
      updatedAt: competition.startsAt,
      ...fields,
    });
    for (let i = 0; i < evidence; i++) {
      await ctx.db.insert("evidence", {
        owner: { kind: "missionClaim", missionClaimId: claimId },
        competitionId: competition._id,
        kind: "image",
        storageId: await newStorageId(),
        createdBy: fields.createdBy,
        updatedAt: competition.startsAt,
      });
    }
    return (await ctx.db.get("missionClaims", claimId))!;
  };

  await mission("Draw the city's legends on a wall", "draft", 40);
  await mission("Swim in the river at dawn", "draft", 60);

  const pendingId = await mission("Find the hidden gargoyle", "open", 30);
  await claim(
    pendingId,
    {
      status: "pending",
      initiator: "team",
      createdBy: memberId,
      note: "Seed: behind the cathedral, photos attached.",
      linkedEntryIds: linkable.map((entry) => entry._id),
    },
    2,
  );

  const approvedId = await mission("Run the old walls end to end", "open", 25);
  await claim(
    approvedId,
    {
      status: "rejected",
      initiator: "team",
      createdBy: captainId,
      rejectionReason: "Seed: the route skips the northern gate.",
      reviewedAt: competition.startsAt,
      reviewedBy: creatorId,
    },
    1,
  );
  const approved = await claim(
    approvedId,
    { status: "pending", initiator: "team", createdBy: captainId },
    1,
  );
  await approveMissionClaim(ctx, approved, { reviewedBy: creatorId, createdBy: creatorId });

  const recordedId = await mission("Cheer at the night market", "closed", 20);
  const recorded = await claim(recordedId, {
    status: "approved",
    initiator: "reviewer",
    createdBy: creatorId,
    note: "Seed: seen in person by the reviewer.",
  });
  await approveMissionClaim(ctx, recorded, { reviewedBy: creatorId, createdBy: creatorId });

  const withdrawnId = await mission("Ring the tram bell", "closed", 15);
  await claim(withdrawnId, { status: "withdrawn", initiator: "team", createdBy: memberId });
}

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
    const newStorageId = async () => {
      const storageId = pool.shift();
      if (storageId === undefined) {
        throw new Error(`the season fixture wants more than ${storageIds.length} files`);
      }
      return storageId;
    };
    const { rows } = await writeSeasonFixture(ctx, presetKey, newStorageId);

    const teamRow = rows.find((row) => row.table === "teams");
    if (teamRow === undefined) throw new Error("the season fixture wrote no Team");
    await postSeedAdjustments(ctx, presetKey, teamRow.id);
    await seedEntries(ctx, presetKey, teamRow.id, newStorageId);
    // Missions ran in 2026 only (docs/storage-schema.md's grounding check).
    if (presetKey === "2026") await seedMissions(ctx, presetKey, teamRow.id, newStorageId);
    if (pool.length > 0) {
      throw new Error(
        `the season fixture left ${pool.length} of ${storageIds.length} files unused`,
      );
    }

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
      for (let file = 0; file < SEASON_FIXTURE_FILES[presetKey]; file++) {
        storageIds.push(await ctx.storage.store(placeholderImage()));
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
