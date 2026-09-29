import { expect, test } from "vitest";

import { testConvex } from "../testing/client";
import { type PresetKey, type SeededRow, seedSeasonFixture } from "../testing/seasonFixtures";
import type { Id, TableNames } from "./_generated/dataModel";
import { ledgerAggregate } from "./ledger";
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
// alone. This file does the other half: one cross-table fixture per Preset
// (testing/seasonFixtures.ts), wired together the way a real season is — the
// Competition and its snapshot, the Team's roster, an approved Entry with its
// Evidence and its ledger rows, the notifications those transitions imply —
// plus the convention sweep that no table takes a `createdAt`.
//
// Validators never cross-check foreign keys, so the tests come in two halves:
// one asserts every row reads back as it was written, the other that the ids
// inside those rows point at the fixture's own rows. A Participation hung off
// another Team's Entry would pass the first and fail the second.

// Every table in the schema, read off the schema itself so a new table joins
// the sweep below without anyone remembering to list it here.
const TABLE_NAMES = Object.keys(schema.tables) as TableNames[];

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
    const t = testConvex(modules);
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
    const t = testConvex(modules);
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

test.each(presetKeys)(
  "the %s season fixture's ledger rows are all in the Standings aggregate",
  async (presetKey) => {
    const t = testConvex(modules);
    const { rows } = await seedSeasonFixture(t, presetKey);
    const competition = onlyRow(rows, "competitions");
    const team = onlyRow(rows, "teams");
    const ledger = rowsOf(rows, "ledger");

    const total = await t.run((ctx) =>
      ledgerAggregate.sum(ctx, {
        namespace: competition.id,
        bounds: { prefix: [team.id] },
      }),
    );

    expect(ledger.length).toBeGreaterThan(0);
    expect(total).toBe(
      ledger.reduce((sum, row) => sum + row.payload.amount, 0),
    );
  },
);

test("the 2026 fixture touches all 17 tables, 2025 all but the two Mission ones", async () => {
  const tablesTouched = async (presetKey: PresetKey) => {
    const { rows } = await seedSeasonFixture(
      testConvex(modules),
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
    const t = testConvex(modules);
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
