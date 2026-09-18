import type { WithoutSystemFields } from "convex/server";
import { convexTest, type TestConvex } from "convex-test";
import { expect, test } from "vitest";

import type { Doc, Id, TableNames } from "./_generated/dataModel";
import type { NotificationEvent, NotificationKind } from "./notifications";
import { PRESETS } from "./presets";
import schema from "./schema";

// Vite provides `import.meta.glob`; typing it here keeps the Convex tsconfig
// untouched.
declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

// convex-test's default module glob is relative to its own dist directory, which
// does not resolve under Bun's package store, so hand it this directory instead.
const modules = import.meta.glob("./**/*.*s");

// schema.test.ts and presets.test.ts seed one table at a time, each row standing
// alone. This file does the other half: one cross-table fixture per Preset,
// wired together the way a real season is — the Competition and its snapshot,
// the Team's roster, an approved Entry with its Evidence and its ledger rows,
// the notifications those transitions imply — plus the convention sweep that no
// table takes a `createdAt`.
//
// Validators never cross-check foreign keys, so the tests come in two halves:
// one asserts every row reads back as it was written, the other that the ids
// inside those rows point at the fixture's own rows. A Participation hung off
// another Team's Entry would pass the first and fail the second.

type PresetKey = keyof typeof PRESETS;

// One row the fixture wrote: its table, its id and the exact payload handed to
// `ctx.db.insert`. Distributed over the table names so `payload` stays the
// document type of `table` rather than the fields all seventeen tables share.
type SeededRow = {
  [Table in TableNames]: {
    table: Table;
    id: Id<Table>;
    payload: WithoutSystemFields<Doc<Table>>;
  };
}[TableNames];

// Every table in the schema, read off the schema itself so a new table joins
// the sweep below without anyone remembering to list it here.
const TABLE_NAMES = Object.keys(schema.tables) as TableNames[];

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

/**
 * Seeds one grounded season for `presetKey` and returns every row it wrote.
 *
 * The 2026 run touches all seventeen tables; the 2025 run is deliberately
 * `missions`/`missionClaims`-short, because the 2025 format had no Missions
 * (docs/storage-schema.md's grounding check) — that gap is asserted below, not
 * a hole to be filled.
 */
async function seedSeasonFixture(
  t: TestConvex<typeof schema>,
  presetKey: PresetKey,
) {
  return t.run(async (ctx) => {
    const rows: SeededRow[] = [];

    // Captures the payload beside the id, so the round-trip assertions compare
    // the row that came back against the object that went in.
    async function insert<Table extends TableNames>(
      table: Table,
      payload: WithoutSystemFields<Doc<Table>>,
    ): Promise<Id<Table>> {
      const id = await ctx.db.insert(table, payload);
      // `table`, `id` and `payload` agree by construction; the compiler cannot
      // see that a generic instantiation is one member of the union above.
      rows.push({ table, id, payload } as unknown as SeededRow);

      return id;
    }

    const clock = seasonClock(presetKey);
    const preset = PRESETS[presetKey];
    const { config } = preset;

    const user = (handle: string) =>
      insert("users", {
        clerkUserId: `user_${presetKey}_${handle}`,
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
    const shareAmount = teamAmount / fulfilledCount;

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
        storageId: await ctx.storage.store(new Blob(["proof"])),
        createdBy: userId,
        updatedAt: clock.fulfilledAt,
      });
    }

    // Missions ran in 2026 only (docs/storage-schema.md's grounding check).
    let missionAward:
      | {
          missionId: Id<"missions">;
          missionClaimId: Id<"missionClaims">;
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

      missionAward = { missionId, missionClaimId, points };
    }

    // One award row per fulfilled Participation, the split of the Team's tier
    // points; `shareIndex` is the row's place in the largest-remainder split.
    for (const [
      shareIndex,
      { userId, participationId },
    ] of fulfilments.entries()) {
      await insert("ledger", {
        competitionId,
        teamId,
        userId,
        amount: shareAmount,
        source: { kind: "entry", entryId, participationId },
        basis: {
          configVersion: 1,
          tierKey: tier.key,
          tierPoints: teamAmount,
          groupQualified: true,
          fulfilledCount,
          teamSize: roster.length,
          shareIndex,
        },
        // Copied from the Entry, not the approval instant.
        occurredAt: clock.occurredAt,
        createdBy: creatorId,
      });
    }

    if (missionAward !== undefined) {
      // Team-level, so no `userId`; the basis is the Mission's own points.
      await insert("ledger", {
        competitionId,
        teamId,
        amount: missionAward.points,
        source: {
          kind: "missionClaim",
          missionClaimId: missionAward.missionClaimId,
        },
        basis: { missionPoints: missionAward.points },
        occurredAt: clock.missionReviewedAt,
        createdBy: creatorId,
      });
    }

    const adjustmentId = await insert("ledger", {
      competitionId,
      teamId,
      amount: ADJUSTMENT_AMOUNT,
      source: { kind: "adjustment", reason: ADJUSTMENT_REASON },
      basis: {},
      occurredAt: clock.adjustedAt,
      createdBy: creatorId,
    });
    // The Adjustment is what gets reversed, never an award: reversing an award
    // would leave the Entry and the MissionClaim `approved` with their points
    // zeroed. The reversal copies `source`, `teamId`, `userId`, `occurredAt`
    // and `basis`, negates `amount` and carries the manager's words in `reason`.
    await insert("ledger", {
      competitionId,
      teamId,
      amount: -ADJUSTMENT_AMOUNT,
      source: { kind: "adjustment", reason: ADJUSTMENT_REASON },
      basis: {},
      reversalOf: adjustmentId,
      reason: "Posted against the wrong Team.",
      occurredAt: clock.adjustedAt,
      createdBy: creatorId,
    });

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
        amount: shareAmount,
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
          missionClaimId: missionAward.missionClaimId,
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
      storageId: await ctx.storage.store(new Blob(["unattached"])),
      userId: captainUserId,
    });

    return { rows };
  });
}

// The rows the fixture wrote for one table, still typed as that table's
// document, so the cross-table assertions below read its fields by name.
function rowsOf<Table extends TableNames>(rows: SeededRow[], table: Table) {
  return rows.filter(
    (row): row is Extract<SeededRow, { table: Table }> => row.table === table,
  );
}

function onlyRow<Table extends TableNames>(rows: SeededRow[], table: Table) {
  const [row, ...rest] = rowsOf(rows, table);
  if (row === undefined || rest.length > 0) {
    throw new Error(
      `the fixture wrote ${rest.length + (row === undefined ? 0 : 1)} ${table} rows, expected one`,
    );
  }

  return row;
}

// One notification of the given kind, narrowed out of the catalogue union.
function eventOf<Kind extends NotificationKind>(
  events: NotificationEvent[],
  kind: Kind,
) {
  const event = events.find(
    (candidate): candidate is Extract<NotificationEvent, { kind: Kind }> =>
      candidate.kind === kind,
  );
  if (event === undefined) {
    throw new Error(`the fixture wrote no ${kind} notification`);
  }

  return event;
}

const presetKeys = ["2025", "2026"] as const;

test.each(presetKeys)(
  "every row of the %s season fixture reads back as it was written",
  async (presetKey) => {
    const t = convexTest(schema, modules);
    const { rows } = await seedSeasonFixture(t, presetKey);

    const stored = await t.run((ctx) =>
      Promise.all(rows.map((row) => ctx.db.get(row.id))),
    );

    expect(rows.length).toBeGreaterThan(0);
    rows.forEach((row, index) => {
      // `toMatchObject` against the insert payload itself, so every field — the
      // ids included — is compared to what the fixture actually wrote. That a
      // payload's ids are the *right* ones is the next test's job.
      expect(stored[index], `${row.table} row ${index}`).toMatchObject(
        row.payload,
      );
    });
  },
);

test.each(presetKeys)(
  "the %s season fixture's rows point at one another",
  async (presetKey) => {
    const t = convexTest(schema, modules);
    const { rows } = await seedSeasonFixture(t, presetKey);

    const competition = onlyRow(rows, "competitions");
    const team = onlyRow(rows, "teams");
    const entry = onlyRow(rows, "entries");
    const participations = rowsOf(rows, "participations");
    const evidence = rowsOf(rows, "evidence");
    const ledger = rowsOf(rows, "ledger");
    const events = rowsOf(rows, "notifications").map((row) => row.payload.event);

    // Nothing in the fixture belongs to another Competition or another Team:
    // these two fields are denormalised onto nine tables, so a copy-paste that
    // grabbed the wrong id would otherwise pass validation unnoticed.
    for (const row of rows) {
      const payload = row.payload as {
        competitionId?: Id<"competitions">;
        teamId?: Id<"teams">;
      };
      if (payload.competitionId !== undefined) {
        expect(payload.competitionId, `${row.table}.competitionId`).toBe(
          competition.id,
        );
      }
      if (payload.teamId !== undefined) {
        expect(payload.teamId, `${row.table}.teamId`).toBe(team.id);
      }
    }

    // The Entry's roster, and one item of proof per roster member.
    expect(participations.map((row) => row.payload.entryId)).toEqual([
      entry.id,
      entry.id,
    ]);
    expect(evidence.map((row) => row.payload.owner)).toEqual(
      participations.map((row) => ({
        kind: "participation",
        participationId: row.id,
      })),
    );

    // One award row per fulfilled Participation, and the shares add up to the
    // Team-level tier points the Preset declares.
    const tier = PRESETS[presetKey].config.scoring.tiers[0];
    if (tier === undefined) throw new Error("the preset declares no tiers");
    const awards = ledger.filter((row) => row.payload.source.kind === "entry");

    expect(awards.map((row) => row.payload.source)).toEqual(
      participations.map((row) => ({
        kind: "entry",
        entryId: entry.id,
        participationId: row.id,
      })),
    );
    expect(awards.map((row) => row.payload.userId)).toEqual(
      participations.map((row) => row.payload.userId),
    );
    expect(
      awards.reduce((total, row) => total + row.payload.amount, 0),
    ).toBe(tier.points.group);

    // Exactly one reversal, and it undoes the Adjustment — never an award.
    // Reversing an award would leave the Entry `approved` with its points gone.
    const reversals = ledger.filter(
      (row) => row.payload.reversalOf !== undefined,
    );
    const [reversal] = reversals;
    if (reversal?.payload.reversalOf === undefined) {
      throw new Error("the fixture wrote no reversal");
    }
    expect(reversals).toHaveLength(1);

    const reversed = await t.run((ctx) =>
      ctx.db.get(reversal.payload.reversalOf as Id<"ledger">),
    );
    expect(reversed?.source.kind).toBe("adjustment");
    expect(reversed?.reversalOf).toBeUndefined();
    // A reversal copies the reversed row's source, occurredAt and basis, and
    // negates its amount.
    expect(reversal.payload.source).toEqual(reversed?.source);
    expect(reversal.payload.occurredAt).toBe(reversed?.occurredAt);
    expect(reversal.payload.amount).toBe(-(reversed?.amount ?? 0));
    expect(reversal.payload.reason).toEqual(expect.any(String));
    // Which is why the Entry, and its awards, are still standing.
    expect(entry.payload.status).toBe("approved");

    // One notification per transition the fixture performed, each carrying the
    // id of the row that transitioned.
    const joinRequests = rowsOf(rows, "joinRequests");
    const request = joinRequests.find(
      (row) => row.payload.initiator === "user",
    );
    const invite = joinRequests.find((row) => row.payload.initiator === "team");
    const adjustment = ledger.find(
      (row) =>
        row.payload.source.kind === "adjustment" &&
        row.payload.reversalOf === undefined,
    );
    if (
      request === undefined ||
      invite === undefined ||
      adjustment === undefined
    ) {
      throw new Error("the fixture is missing a row its notifications name");
    }

    expect(eventOf(events, "joinRequestReceived")).toMatchObject({
      joinRequestId: request.id,
      teamId: team.id,
      userId: request.payload.userId,
    });
    expect(eventOf(events, "inviteReceived")).toMatchObject({
      joinRequestId: invite.id,
      teamId: team.id,
    });
    expect(eventOf(events, "entryApproved")).toMatchObject({
      entryId: entry.id,
      teamId: team.id,
      teamAmount: tier.points.group,
      // The recipient's own share of that total.
      amount: tier.points.group / participations.length,
    });
    expect(eventOf(events, "adjustmentPosted")).toMatchObject({
      ledgerId: adjustment.id,
      teamId: team.id,
      amount: adjustment.payload.amount,
      reversal: false,
    });

    if (presetKey === "2025") {
      // 2025 ran no Missions, so no Mission rows and no Mission notification.
      expect(rowsOf(rows, "missions")).toHaveLength(0);
      expect(rowsOf(rows, "missionClaims")).toHaveLength(0);
      expect(events.map((event) => event.kind)).not.toContain(
        "missionClaimApproved",
      );

      return;
    }

    const mission = onlyRow(rows, "missions");
    const claim = onlyRow(rows, "missionClaims");

    expect(claim.payload.missionId).toBe(mission.id);
    expect(claim.payload.linkedEntryIds).toEqual([entry.id]);
    expect(claim.payload.status).toBe("approved");

    const missionAward = ledger.find(
      (row) => row.payload.source.kind === "missionClaim",
    );
    expect(missionAward?.payload.source).toEqual({
      kind: "missionClaim",
      missionClaimId: claim.id,
    });
    // Team-level, so nobody's personal total moves.
    expect(missionAward?.payload.userId).toBeUndefined();
    expect(missionAward?.payload.amount).toBe(mission.payload.points);
    expect(missionAward?.payload.basis).toEqual({
      missionPoints: mission.payload.points,
    });

    expect(eventOf(events, "missionClaimApproved")).toMatchObject({
      missionClaimId: claim.id,
      missionId: mission.id,
      teamId: team.id,
      amount: mission.payload.points,
    });
  },
);

test("the 2026 fixture touches all 17 tables, 2025 all but the two Mission ones", async () => {
  const tablesTouched = async (presetKey: PresetKey) => {
    const { rows } = await seedSeasonFixture(
      convexTest(schema, modules),
      presetKey,
    );

    return new Set<TableNames>(rows.map((row) => row.table));
  };

  const [tables2025, tables2026] = await Promise.all([
    tablesTouched("2025"),
    tablesTouched("2026"),
  ]);

  expect(TABLE_NAMES).toHaveLength(17);
  // A table the builder forgets fails here rather than passing silently.
  expect([...tables2026].sort()).toEqual([...TABLE_NAMES].sort());
  // 2025 had no Missions (docs/storage-schema.md's grounding check), so its
  // shortfall is exactly the two Mission tables — deliberate, not a gap to fill.
  expect(TABLE_NAMES.filter((table) => !tables2025.has(table)).sort()).toEqual([
    "missionClaims",
    "missions",
  ]);
});

// The convention sweep: `_creationTime` is the creation stamp, so no table takes
// a `createdAt` field. Each case is a real row from the 2026 fixture — valid on
// its own — with exactly that one field added, so the rejection can only come
// from it. `createdBy` on users/notifications/notificationPreferences and
// `updatedAt` on ledger/competitionConfigVersions are covered in schema.test.ts
// and presets.test.ts and are not repeated here.
test.each(TABLE_NAMES)(
  "a row in %s carrying an extra createdAt field is rejected",
  async (table) => {
    const t = convexTest(schema, modules);
    const { rows } = await seedSeasonFixture(t, "2026");
    const row = rows.find((candidate) => candidate.table === table);
    if (row === undefined) throw new Error(`the fixture seeded no ${table} row`);

    await expect(
      t.run((ctx) => {
        // `table` and `row.payload` correlate at runtime but not in the type
        // system, so the generic insert is cast once, here.
        const insert = ctx.db.insert as unknown as (
          table: string,
          value: Record<string, unknown>,
        ) => Promise<unknown>;

        return insert(table, { ...row.payload, createdAt: Date.now() });
      }),
    ).rejects.toThrow(/Validator error/);
  },
);
