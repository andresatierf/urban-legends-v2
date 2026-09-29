import type { WithoutSystemFields } from "convex/server";

import type { Doc, Id, TableNames } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { awardEntry, awardMissionClaim, reverseSource, writeAdjustment } from "./ledger";
import { PRESETS } from "./presets";

// One cross-table season per Preset, wired together the way a real season is.
// convex/seasonFixtures.test.ts asserts it; the apps' screen tests seed from it
// through testing/seasonFixtures.ts, and devTools:seed loads it into a dev
// deployment. It lives under convex/ so a deployed function never imports from
// testing/, and exports no Convex functions.

export type PresetKey = keyof typeof PRESETS;

// One row the fixture wrote: its table, its id and the exact payload handed to
// `db.insert` (for ledger rows, the stored row the writer returned, minus its
// system fields). Distributed over the table names so `payload` stays the
// document type of `table` rather than the fields all seventeen tables share.
export type SeededRow = {
  [Table in TableNames]: {
    table: Table;
    id: Id<Table>;
    payload: WithoutSystemFields<Doc<Table>>;
  };
}[TableNames];

// The fixture's beats, in the Preset's own year: a distinct instant per moment
// so a read-back mismatch names which one it came from.
function seasonClock(presetKey: PresetKey) {
  const year = Number(presetKey);
  const at = (month: number, day: number, hour = 0) =>
    Date.UTC(year, month, day, hour);

  return {
    competitionWrittenAt: at(6, 20),
    registrationOpensAt: at(7, 1),
    teamCreatedAt: at(7, 5),
    requestedAt: at(7, 10),
    // Creation + 7 days; the 7 days is a code constant.
    requestExpiresAt: at(7, 17),
    registrationClosesAt: at(7, 25),
    startsAt: at(8, 1),
    occurredAt: at(8, 15, 7),
    fulfilledAt: at(8, 15, 20),
    reviewedAt: at(8, 16, 9),
    missionReviewedAt: at(8, 20, 9),
    adjustedAt: at(8, 21, 9),
    endsAt: at(10, 30),
  };
}

// Reused by the adjustment and by the reversal that negates it: a reversal
// copies the reversed row's `source`, so the reason inside it is the same words.
const ADJUSTMENT_REASON = "Manual penalty: a duplicate entry slipped through.";
// Negative, as a penalty is; the reversal below negates it back.
const ADJUSTMENT_AMOUNT = -5;

// The Clerk id the fixture gives the User it calls `handle`; devTools:seed
// looks up the creator by it to tell whether a Preset is already loaded.
export function fixtureClerkUserId(presetKey: PresetKey, handle: string) {
  return `user_${presetKey}_${handle}`;
}

/**
 * Writes one grounded season for `presetKey` and returns every row it wrote.
 * Each Evidence and pending upload takes its blob from `newStorageId`, since
 * only an action can store one and this runs inside a mutation too. The ledger
 * rows go through convex/ledger.ts, so the Standings aggregate counts them.
 *
 * The 2026 run touches all seventeen tables; the 2025 run is deliberately
 * `missions`/`missionClaims`-short, because the 2025 format had no Missions
 * (docs/storage-schema.md's grounding check) — that gap is asserted in
 * convex/seasonFixtures.test.ts, not a hole to be filled.
 */
export async function writeSeasonFixture(
  ctx: MutationCtx,
  presetKey: PresetKey,
  newStorageId: () => Promise<Id<"_storage">>,
) {
  const db = ctx.db;
  const rows: SeededRow[] = [];

  // Captures the payload beside the id, so the round-trip assertions compare
  // the row that came back against the object that went in.
  async function insert<Table extends TableNames>(
    table: Table,
    payload: WithoutSystemFields<Doc<Table>>,
  ): Promise<Id<Table>> {
    const id = await db.insert(table, payload);
    // `table`, `id` and `payload` agree by construction; the compiler cannot
    // see that a generic instantiation is one member of the union above.
    rows.push({ table, id, payload } as unknown as SeededRow);

    return id;
  }

  // Records the rows a ledger writer returned, as `insert` records its own.
  function recordLedger(docs: Doc<"ledger">[]) {
    for (const { _id, _creationTime, ...payload } of docs) {
      rows.push({ table: "ledger", id: _id, payload });
    }
  }

  const clock = seasonClock(presetKey);
  const preset = PRESETS[presetKey];
  const { config } = preset;

  const user = (handle: string) =>
    insert("users", {
      clerkUserId: fixtureClerkUserId(presetKey, handle),
      clerkUpdatedAt: clock.competitionWrittenAt,
      updatedAt: clock.competitionWrittenAt,
    });

  // The creator is an Organizer and the Competition's manager, and is
  // deliberately off the Team's roster: they are also the reviewer below, and
  // reviewing your own Team is refused (docs/storage-schema.md, Authority).
  const creatorId = await user("creator");
  const captainUserId = await user("captain");
  const memberUserId = await user("member");
  const requesterUserId = await user("requester");
  const inviteeUserId = await user("invitee");

  // The bootstrap grant records itself: this fixture has no Admin row above it.
  await insert("systemRoles", {
    userId: creatorId,
    role: "organizer",
    createdBy: creatorId,
    updatedAt: clock.competitionWrittenAt,
  });

  const competitionId = await insert("competitions", {
    name: preset.label,
    description: preset.description,
    status: "active",
    startsAt: clock.startsAt,
    endsAt: clock.endsAt,
    registrationOpensAt: clock.registrationOpensAt,
    registrationClosesAt: clock.registrationClosesAt,
    presetKey,
    config,
    configVersion: 1,
    createdBy: creatorId,
    updatedAt: clock.startsAt,
  });

  // The snapshot every ledger row's `basis.configVersion` resolves to.
  await insert("competitionConfigVersions", {
    competitionId,
    version: 1,
    config,
    createdBy: creatorId,
  });

  await insert("competitionRoles", {
    userId: creatorId,
    competitionId,
    role: "competition_manager",
    createdBy: creatorId,
    updatedAt: clock.competitionWrittenAt,
  });

  // Two live stints plus two pending requests, mid-registration: `teamSize`'s
  // minimum of three is a gate at registration close, not a row-level rule.
  const teamId = await insert("teams", {
    competitionId,
    name: "Night Owls",
    joinPolicy: "open",
    createdBy: captainUserId,
    updatedAt: clock.teamCreatedAt,
  });

  await insert("teamMembers", {
    teamId,
    userId: captainUserId,
    competitionId,
    role: "captain",
    joinedAt: clock.teamCreatedAt,
    createdBy: captainUserId,
    updatedAt: clock.teamCreatedAt,
  });
  await insert("teamMembers", {
    teamId,
    userId: memberUserId,
    competitionId,
    role: "member",
    joinedAt: clock.teamCreatedAt,
    createdBy: captainUserId,
    updatedAt: clock.teamCreatedAt,
  });

  // Both directions of the one request row: a User asking to join, and the
  // Team inviting somebody. `createdBy` is what tells them apart from
  // `userId`, which always names the prospective member.
  const joinRequestId = await insert("joinRequests", {
    teamId,
    userId: requesterUserId,
    competitionId,
    initiator: "user",
    status: "pending",
    message: "I run most mornings and would like in.",
    expiresAt: clock.requestExpiresAt,
    createdBy: requesterUserId,
    updatedAt: clock.requestedAt,
  });
  const inviteId = await insert("joinRequests", {
    teamId,
    userId: inviteeUserId,
    competitionId,
    initiator: "team",
    status: "pending",
    expiresAt: clock.requestExpiresAt,
    createdBy: captainUserId,
    updatedAt: clock.requestedAt,
  });

  // The scoring numbers come from the Preset's own config, not from
  // literals, so the fixture stays grounded if a Preset's points move.
  const tier = config.scoring.tiers[0];
  if (tier === undefined) throw new Error("the preset declares no tiers");

  const roster = [captainUserId, memberUserId];
  // Both members fulfilled, which is what clears the Entry for approval; two
  // of two satisfies both group rules (2025's `ratio 0.5`, 2026's `count 2`).
  const fulfilledCount = roster.length;
  const teamAmount = tier.points.group;

  const entryId = await insert("entries", {
    teamId,
    competitionId,
    tier: tier.key,
    occurredAt: clock.occurredAt,
    description: "Sunrise 5k along the river.",
    status: "approved",
    reviewedAt: clock.reviewedAt,
    reviewedBy: creatorId,
    createdBy: captainUserId,
    updatedAt: clock.reviewedAt,
  });

  // Kept as pairs so each award row below carries the Participation's own
  // User rather than whatever sits at the same index of another list.
  const fulfilments: {
    userId: Id<"users">;
    participationId: Id<"participations">;
  }[] = [];
  for (const userId of roster) {
    const participationId = await insert("participations", {
      entryId,
      userId,
      teamId,
      competitionId,
      fulfilledAt: clock.fulfilledAt,
      createdBy: captainUserId,
      updatedAt: clock.fulfilledAt,
    });
    fulfilments.push({ userId, participationId });

    // `config.entry.evidencePerParticipation.min` is 1 in both Presets.
    await insert("evidence", {
      owner: { kind: "participation", participationId },
      competitionId,
      kind: "image",
      storageId: await newStorageId(),
      createdBy: userId,
      updatedAt: clock.fulfilledAt,
    });
  }

  // Missions ran in 2026 only (docs/storage-schema.md's grounding check).
  let missionAward:
    | {
        missionId: Id<"missions">;
        claim: Doc<"missionClaims">;
        points: number;
      }
    | undefined;
  if (presetKey === "2026") {
    const points = 50;
    const missionId = await insert("missions", {
      competitionId,
      title: "Climb every stair in the old town",
      description: "One photo per staircase, whole Team in frame.",
      startsAt: clock.startsAt,
      endsAt: clock.endsAt,
      points,
      maxCompletionsPerTeam: 1,
      status: "open",
      createdBy: creatorId,
      updatedAt: clock.startsAt,
    });
    const missionClaimId = await insert("missionClaims", {
      missionId,
      teamId,
      competitionId,
      initiator: "team",
      status: "approved",
      note: "Eight staircases, photos attached.",
      linkedEntryIds: [entryId],
      reviewedAt: clock.missionReviewedAt,
      reviewedBy: creatorId,
      createdBy: captainUserId,
      updatedAt: clock.missionReviewedAt,
    });

    const claim = await db.get("missionClaims", missionClaimId);
    if (claim === null) throw new Error("the MissionClaim just written is gone");
    missionAward = { missionId, claim, points };
  }

  const entry = await db.get("entries", entryId);
  if (entry === null) throw new Error("the Entry just written is gone");

  // One award row per fulfilled Participation, the split of the Team's tier
  // points; `shareIndex` is the row's place in the largest-remainder split, and
  // `occurredAt` is copied from the Entry, not the approval instant.
  const awards = await awardEntry(ctx, {
    entry,
    points: teamAmount,
    basis: {
      configVersion: 1,
      tierKey: tier.key,
      tierPoints: teamAmount,
      groupQualified: true,
      fulfilledCount,
      teamSize: roster.length,
    },
    recipients: fulfilments,
    createdBy: creatorId,
  });
  recordLedger(awards);
  const captainAward = awards.find((row) => row.userId === captainUserId);
  if (captainAward === undefined) throw new Error("the captain was awarded nothing");

  if (missionAward !== undefined) {
    // Team-level, so no `userId`; the basis is the Mission's own points, and
    // `occurredAt` the write instant, as an approval's is.
    recordLedger(
      await awardMissionClaim(ctx, {
        claim: missionAward.claim,
        points: missionAward.points,
        createdBy: creatorId,
      }),
    );
  }

  // Stamped with the write instant, not the fixture clock.
  const adjustment = await writeAdjustment(ctx, {
    competitionId,
    teamId,
    amount: ADJUSTMENT_AMOUNT,
    reason: ADJUSTMENT_REASON,
    createdBy: creatorId,
  });
  recordLedger([adjustment]);
  const adjustmentId = adjustment._id;
  // The Adjustment is what gets reversed, never an award: reversing an award
  // would leave the Entry and the MissionClaim `approved` with their points
  // zeroed. The reversal copies `source`, `teamId`, `userId`, `occurredAt`
  // and `basis`, negates `amount` and carries the manager's words in `reason`.
  recordLedger(
    await reverseSource(
      ctx,
      { kind: "adjustment", ledgerId: adjustmentId },
      { reason: "Posted against the wrong Team.", createdBy: creatorId },
    ),
  );

  // One row per kind the transitions above actually imply, each addressed to
  // the User it concerns, with `actorId` naming who acted.
  await insert("notifications", {
    userId: captainUserId,
    competitionId,
    actorId: requesterUserId,
    event: {
      kind: "joinRequestReceived",
      joinRequestId,
      teamId,
      userId: requesterUserId,
    },
    updatedAt: clock.requestedAt,
  });
  await insert("notifications", {
    userId: inviteeUserId,
    competitionId,
    actorId: captainUserId,
    event: { kind: "inviteReceived", joinRequestId: inviteId, teamId },
    updatedAt: clock.requestedAt,
  });
  await insert("notifications", {
    userId: captainUserId,
    competitionId,
    actorId: creatorId,
    event: {
      kind: "entryApproved",
      entryId,
      teamId,
      // The recipient's own Award; `teamAmount` is the Entry total.
      amount: captainAward.amount,
      teamAmount,
      groupQualified: true,
    },
    updatedAt: clock.reviewedAt,
  });
  if (missionAward !== undefined) {
    await insert("notifications", {
      userId: captainUserId,
      competitionId,
      actorId: creatorId,
      event: {
        kind: "missionClaimApproved",
        missionClaimId: missionAward.claim._id,
        missionId: missionAward.missionId,
        teamId,
        amount: missionAward.points,
      },
      updatedAt: clock.missionReviewedAt,
    });
  }
  await insert("notifications", {
    userId: captainUserId,
    competitionId,
    actorId: creatorId,
    event: {
      kind: "adjustmentPosted",
      ledgerId: adjustmentId,
      teamId,
      // Signed, as the ledger row is.
      amount: ADJUSTMENT_AMOUNT,
      reason: ADJUSTMENT_REASON,
      reversal: false,
    },
    updatedAt: clock.adjustedAt,
  });

  // Written lazily on the creator's first edit; absent rows mean the defaults.
  await insert("notificationPreferences", {
    userId: creatorId,
    categories: { review: { push: false } },
    updatedAt: clock.reviewedAt,
  });

  // An upload with no Evidence row pointing at it yet: what the orphan sweep
  // reads.
  await insert("pendingUploads", {
    storageId: await newStorageId(),
    userId: captainUserId,
  });

  return { rows };
}
