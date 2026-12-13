import { type Configuration } from "@urban-legends/domain";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { pushNotifications } from "./notifications";
import { PRESETS } from "./presets";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

const modules = import.meta.glob("./**/*.*s");

// Auto approval notifies, and every push send schedules the component's
// coordinator; timers are faked and never advanced, so no push reaches `fetch`.
const fetchStub = vi.fn(() => Promise.reject(new Error("no network in tests")));

const NOW = 1_700_000_000_000;
const HOUR = 60 * 60 * 1000;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  vi.stubGlobal("fetch", fetchStub);
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  expect(fetchStub).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

const MANUAL: Configuration = { ...PRESETS["2026"].config, caps: [] };
const AUTO: Configuration = { ...MANUAL, review: { entries: "manual", missionClaims: "auto" } };

// Seed helpers stay in this file: a non-test module under convex/ would be
// bundled by Convex.
function seedUser(t: TestBackend, clerkUserId: string) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000 }),
  );
}

function seedCompetition(
  t: TestBackend,
  createdBy: Id<"users">,
  status: Doc<"competitions">["status"],
  config: Configuration,
) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name: `Urban Legends ${status}`,
      description: "The annual run.",
      status,
      startsAt: NOW - 24 * HOUR,
      endsAt: NOW + 7 * 24 * HOUR,
      registrationOpensAt: NOW - 30 * 24 * HOUR,
      registrationClosesAt: NOW - 25 * HOUR,
      config,
      configVersion: 1,
      createdBy,
      updatedAt: 1000,
    }),
  );
}

function seedTeam(
  t: TestBackend,
  competitionId: Id<"competitions">,
  createdBy: Id<"users">,
  name: string,
) {
  return t.run((ctx) =>
    ctx.db.insert("teams", { competitionId, name, joinPolicy: "open", createdBy, updatedAt: 1000 }),
  );
}

function seedTeamMember(
  t: TestBackend,
  userId: Id<"users">,
  teamId: Id<"teams">,
  extra: { leftAt?: number; role?: Doc<"teamMembers">["role"] } = {},
) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    return ctx.db.insert("teamMembers", {
      teamId,
      userId,
      competitionId: team!.competitionId,
      role: "member",
      joinedAt: 1000,
      createdBy: userId,
      updatedAt: 1000,
      ...extra,
    });
  });
}

function seedCompetitionRole(
  t: TestBackend,
  userId: Id<"users">,
  competitionId: Id<"competitions">,
  role: Doc<"competitionRoles">["role"],
) {
  return t.run((ctx) =>
    ctx.db.insert("competitionRoles", {
      userId,
      competitionId,
      role,
      createdBy: userId,
      updatedAt: 1000,
    }),
  );
}

function seedMission(
  t: TestBackend,
  competitionId: Id<"competitions">,
  createdBy: Id<"users">,
  fields: Partial<Doc<"missions">> = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("missions", {
      competitionId,
      title: "Sunrise",
      description: "Photograph the sunrise from a rooftop.",
      startsAt: NOW,
      endsAt: NOW + 24 * HOUR,
      points: 50,
      maxCompletionsPerTeam: 1,
      status: "open",
      createdBy,
      updatedAt: 1000,
      ...fields,
    }),
  );
}

function seedClaim(
  t: TestBackend,
  missionId: Id<"missions">,
  teamId: Id<"teams">,
  createdBy: Id<"users">,
  status: Doc<"missionClaims">["status"],
) {
  return t.run(async (ctx) => {
    const mission = await ctx.db.get("missions", missionId);
    return ctx.db.insert("missionClaims", {
      missionId,
      teamId,
      competitionId: mission!.competitionId,
      initiator: "team",
      status,
      linkedEntryIds: [],
      createdBy,
      updatedAt: 1000,
    });
  });
}

function seedEntry(
  t: TestBackend,
  teamId: Id<"teams">,
  createdBy: Id<"users">,
  status: Doc<"entries">["status"],
  occurredAt = NOW - HOUR,
) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    return ctx.db.insert("entries", {
      teamId,
      competitionId: team!.competitionId,
      tier: "regular",
      occurredAt,
      status,
      createdBy,
      updatedAt: 1000,
    });
  });
}

function as(t: TestBackend, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

async function refusalOf(promise: Promise<unknown>) {
  const error = await promise.then(
    () => undefined,
    (thrown: unknown) => thrown,
  );
  expect(error).toBeInstanceOf(ConvexError);
  return (error as ConvexError<{ code: string }>).data;
}

// Uploads `count` images as `clerkUserId` through the public upload path and
// returns their storage ids.
async function upload(t: TestBackend, clerkUserId: string, count = 1) {
  const ids: Id<"_storage">[] = [];
  for (let i = 0; i < count; i++) {
    const storageId = await t.run((ctx) =>
      ctx.storage.store(new Blob([new Uint8Array(16)], { type: "image/jpeg" })),
    );
    await as(t, clerkUserId).action(api.evidence.registerUpload, { storageId });
    ids.push(storageId);
  }
  return ids;
}

function objectExists(t: TestBackend, storageId: Id<"_storage">) {
  return t.run(async (ctx) => (await ctx.db.system.get("_storage", storageId)) !== null);
}

function rowsOf<
  Table extends "missionClaims" | "evidence" | "notifications" | "ledger" | "pendingUploads",
>(t: TestBackend, table: Table) {
  return t.run((ctx) => ctx.db.query(table).collect());
}

// A Competition with the Team Night Owls (Ana, its Captain, Bia, plus Lea who
// left) and Early Birds (Dan). Mia manages it and Rex reviews; Eva holds
// nothing in it. One open Mission worth 50 points, one completion per Team.
async function seedWorld(
  t: TestBackend,
  {
    status = "active",
    config = MANUAL,
  }: { status?: Doc<"competitions">["status"]; config?: Configuration } = {},
) {
  const ownerId = await seedUser(t, "user_owner");
  const competitionId = await seedCompetition(t, ownerId, status, config);
  const miaId = await seedUser(t, "user_mia");
  await seedCompetitionRole(t, miaId, competitionId, "competition_manager");
  const rexId = await seedUser(t, "user_rex");
  await seedCompetitionRole(t, rexId, competitionId, "reviewer");
  const teamId = await seedTeam(t, competitionId, ownerId, "Night Owls");
  const anaId = await seedUser(t, "user_ana");
  const biaId = await seedUser(t, "user_bia");
  const leaId = await seedUser(t, "user_lea");
  await seedTeamMember(t, anaId, teamId, { role: "captain" });
  await seedTeamMember(t, biaId, teamId);
  await seedTeamMember(t, leaId, teamId, { leftAt: 2000 });
  const otherTeamId = await seedTeam(t, competitionId, ownerId, "Early Birds");
  const danId = await seedUser(t, "user_dan");
  await seedTeamMember(t, danId, otherTeamId);
  const evaId = await seedUser(t, "user_eva");
  const missionId = await seedMission(t, competitionId, miaId);
  return {
    ownerId,
    competitionId,
    miaId,
    rexId,
    teamId,
    otherTeamId,
    anaId,
    biaId,
    leaId,
    danId,
    evaId,
    missionId,
  };
}

type ClaimFields = {
  note?: string;
  linkedEntryIds?: Id<"entries">[];
  storageIds?: Id<"_storage">[];
};

function claim(
  t: TestBackend,
  clerkUserId: string,
  missionId: Id<"missions">,
  fields: ClaimFields = {},
) {
  return as(t, clerkUserId).mutation(api.missionClaims.create, {
    missionId,
    linkedEntryIds: [],
    storageIds: [],
    ...fields,
  });
}

function claimOf(t: TestBackend, claimId: Id<"missionClaims">) {
  return t.run((ctx) => ctx.db.get("missionClaims", claimId));
}

describe("missionClaims.create", () => {
  test("a Team claim is pending, with its trimmed note, links and Evidence", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, biaId, missionId } = await seedWorld(t);
    const entryId = await seedEntry(t, teamId, biaId, "pending");
    const storageIds = await upload(t, "user_bia", 2);

    const claimId = await claim(t, "user_bia", missionId, {
      note: "  We were on the roof at 6  ",
      linkedEntryIds: [entryId, entryId],
      storageIds,
    });

    expect(await claimOf(t, claimId)).toMatchObject({
      missionId,
      teamId,
      competitionId,
      initiator: "team",
      status: "pending",
      note: "We were on the roof at 6",
      linkedEntryIds: [entryId],
      createdBy: biaId,
    });
    const evidence = await rowsOf(t, "evidence");
    expect(evidence.map((row) => row.storageId)).toEqual(storageIds);
    for (const row of evidence) {
      expect(row).toMatchObject({
        owner: { kind: "missionClaim", missionClaimId: claimId },
        competitionId,
        createdBy: biaId,
      });
    }
    expect(await rowsOf(t, "pendingUploads")).toEqual([]);
    expect(await rowsOf(t, "ledger")).toEqual([]);
    expect(await rowsOf(t, "notifications")).toEqual([]);
  });

  test("a blank note is stored absent, and a claim needs neither links nor Evidence", async () => {
    const t = testConvex(modules);
    const { missionId } = await seedWorld(t);

    const claimId = await claim(t, "user_ana", missionId, { note: "   " });

    const row = await claimOf(t, claimId);
    expect(row).not.toHaveProperty("note");
    expect(row).toMatchObject({ status: "pending", linkedEntryIds: [] });
  });

  test("links the Team's incomplete, pending and approved Entries", async () => {
    const t = testConvex(modules);
    const { teamId, anaId, missionId } = await seedWorld(t);
    const linked = [
      await seedEntry(t, teamId, anaId, "incomplete"),
      await seedEntry(t, teamId, anaId, "pending"),
      await seedEntry(t, teamId, anaId, "approved"),
    ];

    const claimId = await claim(t, "user_ana", missionId, { linkedEntryIds: linked });

    expect((await claimOf(t, claimId))?.linkedEntryIds).toEqual(linked);
  });

  test("a Mission whose window has passed but is still open is claimable", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, {
      startsAt: NOW - 3 * HOUR,
      endsAt: NOW - HOUR,
    });

    const claimId = await claim(t, "user_ana", missionId);

    expect((await claimOf(t, claimId))?.status).toBe("pending");
  });

  test("a Team may claim again once its last claim was rejected or withdrawn", async () => {
    const t = testConvex(modules);
    const { teamId, anaId, missionId } = await seedWorld(t);
    await seedClaim(t, missionId, teamId, anaId, "rejected");
    await seedClaim(t, missionId, teamId, anaId, "withdrawn");

    const claimId = await claim(t, "user_bia", missionId);

    expect((await claimOf(t, claimId))?.status).toBe("pending");
  });

  describe("refusals, in order", () => {
    test("signed out is unauthenticated", async () => {
      const t = testConvex(modules);
      const { missionId } = await seedWorld(t);

      const refusal = await refusalOf(
        t.mutation(api.missionClaims.create, { missionId, linkedEntryIds: [], storageIds: [] }),
      );

      expect(refusal).toEqual({ code: "unauthenticated" });
    });

    test("a missing Mission is notFound", async () => {
      const t = testConvex(modules);
      const { competitionId, miaId } = await seedWorld(t);
      const missionId = await seedMission(t, competitionId, miaId);
      await t.run((ctx) => ctx.db.delete("missions", missionId));

      expect(await refusalOf(claim(t, "user_ana", missionId))).toEqual({ code: "notFound" });
    });

    test("anyone not on a live Team is notOnTeam, before the Competition status", async () => {
      const t = testConvex(modules);
      const { missionId } = await seedWorld(t, { status: "ended" });

      for (const user of ["user_eva", "user_lea", "user_rex", "user_mia"]) {
        expect(await refusalOf(claim(t, user, missionId))).toEqual({ code: "notOnTeam" });
      }
    });

    test("an ended Competition is competitionEnded, before the Mission status", async () => {
      const t = testConvex(modules);
      const { competitionId, miaId } = await seedWorld(t, { status: "ended" });
      const missionId = await seedMission(t, competitionId, miaId, { status: "closed" });

      expect(await refusalOf(claim(t, "user_ana", missionId))).toEqual({
        code: "competitionEnded",
      });
    });

    test("a Competition that is not active is competitionNotActive, before the Mission status", async () => {
      const t = testConvex(modules);
      const { competitionId, miaId } = await seedWorld(t, { status: "registration" });
      const missionId = await seedMission(t, competitionId, miaId, { status: "draft" });

      expect(await refusalOf(claim(t, "user_ana", missionId))).toEqual({
        code: "competitionNotActive",
      });
    });

    test("a draft or closed Mission is invalidTransition, before a pending claim", async () => {
      const t = testConvex(modules);
      const { competitionId, teamId, anaId, miaId } = await seedWorld(t);

      for (const status of ["draft", "closed"] as const) {
        const missionId = await seedMission(t, competitionId, miaId, { status });
        await seedClaim(t, missionId, teamId, anaId, "pending");
        expect(await refusalOf(claim(t, "user_ana", missionId))).toEqual({
          code: "invalidTransition",
        });
      }
    });

    test("a pending claim of the Team is claimPending, before the limit", async () => {
      const t = testConvex(modules);
      const { competitionId, teamId, anaId, miaId } = await seedWorld(t);
      const missionId = await seedMission(t, competitionId, miaId, { maxCompletionsPerTeam: 2 });
      await seedClaim(t, missionId, teamId, anaId, "approved");
      await seedClaim(t, missionId, teamId, anaId, "pending");

      expect(await refusalOf(claim(t, "user_bia", missionId))).toEqual({ code: "claimPending" });
    });

    test("another Team's pending claim does not block", async () => {
      const t = testConvex(modules);
      const { otherTeamId, danId, missionId } = await seedWorld(t);
      await seedClaim(t, missionId, otherTeamId, danId, "pending");

      expect((await claimOf(t, await claim(t, "user_ana", missionId)))?.status).toBe("pending");
    });

    test("a Team at its limit is completionLimitReached, before the links", async () => {
      const t = testConvex(modules);
      const { teamId, otherTeamId, anaId, danId, missionId } = await seedWorld(t);
      await seedClaim(t, missionId, teamId, anaId, "approved");
      const foreign = await seedEntry(t, otherTeamId, danId, "pending");

      expect(
        await refusalOf(claim(t, "user_ana", missionId, { linkedEntryIds: [foreign] })),
      ).toEqual({
        code: "completionLimitReached",
      });
    });

    test("a rejected, deleted or other Team's Entry is invalidLinkedEntry, before the note", async () => {
      const t = testConvex(modules);
      const { teamId, otherTeamId, anaId, danId, missionId } = await seedWorld(t);
      const bad = [
        await seedEntry(t, teamId, anaId, "rejected"),
        await seedEntry(t, teamId, anaId, "deleted"),
        await seedEntry(t, otherTeamId, danId, "approved"),
      ];

      for (const entryId of bad) {
        expect(
          await refusalOf(
            claim(t, "user_ana", missionId, { linkedEntryIds: [entryId], note: "x".repeat(281) }),
          ),
        ).toEqual({ code: "invalidLinkedEntry" });
      }
    });

    test("a note over 280 characters is invalidDescription, before the Evidence", async () => {
      const t = testConvex(modules);
      const { missionId } = await seedWorld(t);
      const storageIds = await upload(t, "user_ana", 11);

      expect(
        await refusalOf(claim(t, "user_ana", missionId, { note: "x".repeat(281), storageIds })),
      ).toEqual({
        code: "invalidDescription",
      });
      expect(
        await claimOf(t, await claim(t, "user_ana", missionId, { note: "x".repeat(280) })),
      ).toMatchObject({
        note: "x".repeat(280),
      });
    });

    test("more than 10 images is invalidEvidenceCount", async () => {
      const t = testConvex(modules);
      const { missionId } = await seedWorld(t);
      const storageIds = await upload(t, "user_ana", 11);

      expect(await refusalOf(claim(t, "user_ana", missionId, { storageIds }))).toEqual({
        code: "invalidEvidenceCount",
        min: 0,
        max: 10,
      });
      const claimId = await claim(t, "user_ana", missionId, {
        storageIds: storageIds.slice(0, 10),
      });
      expect(
        (await rowsOf(t, "evidence")).filter((row) => row.owner.kind === "missionClaim"),
      ).toHaveLength(10);
      expect((await claimOf(t, claimId))?.status).toBe("pending");
    });

    test("an upload the caller did not register is invalidUpload", async () => {
      const t = testConvex(modules);
      const { missionId } = await seedWorld(t);
      const [biasUpload] = await upload(t, "user_bia");

      expect(
        await refusalOf(claim(t, "user_ana", missionId, { storageIds: [biasUpload!] })),
      ).toEqual({
        code: "invalidUpload",
      });
      expect(await rowsOf(t, "missionClaims")).toEqual([]);
    });
  });
});

describe("auto approval", () => {
  test("a Team claim is approved in the same mutation: one Team-level Award and missionClaimApproved to the live roster", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId, biaId, missionId } = await seedWorld(t, { config: AUTO });
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, { userId: anaId, pushToken: "ExponentPushToken[ana]" }),
    );

    const claimId = await claim(t, "user_bia", missionId);

    const row = await claimOf(t, claimId);
    expect(row).toMatchObject({ status: "approved", reviewedAt: NOW });
    expect(row).not.toHaveProperty("reviewedBy");
    const ledger = await rowsOf(t, "ledger");
    expect(ledger).toHaveLength(1);
    expect(ledger[0]).toMatchObject({
      competitionId,
      teamId,
      amount: 50,
      source: { kind: "missionClaim", missionClaimId: claimId },
      createdBy: biaId,
    });
    expect(ledger[0]).not.toHaveProperty("userId");

    const notifications = await rowsOf(t, "notifications");
    expect(notifications.map((n) => n.userId).sort()).toEqual([anaId, biaId].sort());
    for (const notification of notifications) {
      expect(notification).toMatchObject({
        competitionId,
        event: {
          kind: "missionClaimApproved",
          missionClaimId: claimId,
          missionId,
          teamId,
          amount: 50,
        },
      });
      expect(notification).not.toHaveProperty("actorId");
    }
    const pushes = await t.run((ctx) =>
      pushNotifications.getNotificationsForUser(ctx, { userId: anaId }),
    );
    expect(pushes).toHaveLength(1);
  });

  test("Standings count the auto-approved claim's points", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, missionId } = await seedWorld(t, { config: AUTO });

    await claim(t, "user_ana", missionId);

    const { rows } = await t.query(api.standings.forCompetition, { competitionId });
    expect(rows.find((row) => row.teamId === teamId)).toMatchObject({ total: 50 });
  });
});

type EditFields = {
  note?: string;
  linkedEntryIds?: Id<"entries">[];
  storageIds?: Id<"_storage">[];
};

function edit(
  t: TestBackend,
  clerkUserId: string,
  claimId: Id<"missionClaims">,
  fields: EditFields = {},
) {
  return as(t, clerkUserId).mutation(api.missionClaims.update, { claimId, ...fields });
}

function withdraw(t: TestBackend, clerkUserId: string, claimId: Id<"missionClaims">) {
  return as(t, clerkUserId).mutation(api.missionClaims.withdraw, { claimId });
}

function claimEvidence(t: TestBackend, claimId: Id<"missionClaims">) {
  return t.run((ctx) =>
    ctx.db
      .query("evidence")
      .withIndex("by_mission_claim", (q) => q.eq("owner.missionClaimId", claimId))
      .collect(),
  );
}

describe("missionClaims.update", () => {
  test("the creator changes the note and links, and a new Evidence set replaces the old, deleting the dropped objects", async () => {
    const t = testConvex(modules);
    const { teamId, biaId, missionId } = await seedWorld(t);
    const first = await seedEntry(t, teamId, biaId, "pending");
    const second = await seedEntry(t, teamId, biaId, "approved");
    const [kept, dropped] = await upload(t, "user_bia", 2);
    const claimId = await claim(t, "user_bia", missionId, {
      note: "First try",
      linkedEntryIds: [first],
      storageIds: [kept!, dropped!],
    });
    const [added] = await upload(t, "user_bia");

    await edit(t, "user_bia", claimId, {
      note: " Second try ",
      linkedEntryIds: [second, second],
      storageIds: [kept!, added!],
    });

    expect(await claimOf(t, claimId)).toMatchObject({
      status: "pending",
      note: "Second try",
      linkedEntryIds: [second],
    });
    expect((await claimEvidence(t, claimId)).map((row) => row.storageId).sort()).toEqual(
      [kept!, added!].sort(),
    );
    expect(await objectExists(t, dropped!)).toBe(false);
    expect(await objectExists(t, kept!)).toBe(true);
    expect(await rowsOf(t, "pendingUploads")).toEqual([]);
  });

  test("fields left out keep their value, and a blank note clears it", async () => {
    const t = testConvex(modules);
    const { teamId, biaId, missionId } = await seedWorld(t);
    const entryId = await seedEntry(t, teamId, biaId, "pending");
    const storageIds = await upload(t, "user_bia");
    const claimId = await claim(t, "user_bia", missionId, {
      note: "Keep me",
      linkedEntryIds: [entryId],
      storageIds,
    });

    await edit(t, "user_bia", claimId, {});
    expect(await claimOf(t, claimId)).toMatchObject({ note: "Keep me", linkedEntryIds: [entryId] });
    expect(await claimEvidence(t, claimId)).toHaveLength(1);

    await edit(t, "user_bia", claimId, { note: "  " });
    expect(await claimOf(t, claimId)).not.toHaveProperty("note");
  });

  test("an empty Evidence set deletes every item and its object", async () => {
    const t = testConvex(modules);
    const { missionId } = await seedWorld(t);
    const storageIds = await upload(t, "user_bia", 2);
    const claimId = await claim(t, "user_bia", missionId, { storageIds });

    await edit(t, "user_bia", claimId, { storageIds: [] });

    expect(await claimEvidence(t, claimId)).toEqual([]);
    for (const storageId of storageIds) expect(await objectExists(t, storageId)).toBe(false);
  });

  test("the Captain edits a claim another member made, including one whose creator has left", async () => {
    const t = testConvex(modules);
    const { teamId, leaId, missionId } = await seedWorld(t);
    const claimId = await seedClaim(t, missionId, teamId, leaId, "pending");

    await edit(t, "user_ana", claimId, { note: "Taken over" });

    expect((await claimOf(t, claimId))?.note).toBe("Taken over");
  });

  test("checks the links, the note and the Evidence as create does", async () => {
    const t = testConvex(modules);
    const { otherTeamId, danId, missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);
    const foreign = await seedEntry(t, otherTeamId, danId, "pending");
    const storageIds = await upload(t, "user_bia", 11);

    expect(await refusalOf(edit(t, "user_bia", claimId, { linkedEntryIds: [foreign] }))).toEqual({
      code: "invalidLinkedEntry",
    });
    expect(await refusalOf(edit(t, "user_bia", claimId, { note: "x".repeat(281) }))).toEqual({
      code: "invalidDescription",
    });
    expect(await refusalOf(edit(t, "user_bia", claimId, { storageIds }))).toEqual({
      code: "invalidEvidenceCount",
      min: 0,
      max: 10,
    });
    const [danUpload] = await upload(t, "user_dan");
    expect(await refusalOf(edit(t, "user_bia", claimId, { storageIds: [danUpload!] }))).toEqual({
      code: "invalidUpload",
    });
  });

  describe("refusals, in order", () => {
    test("another Team's claim is notFound, and so is a missing one", async () => {
      const t = testConvex(modules);
      const { missionId } = await seedWorld(t);
      const claimId = await claim(t, "user_bia", missionId);

      for (const user of ["user_dan", "user_eva"]) {
        expect(await refusalOf(edit(t, user, claimId, { note: "x" }))).toEqual({
          code: "notFound",
        });
      }
      await t.run((ctx) => ctx.db.delete("missionClaims", claimId));
      expect(await refusalOf(edit(t, "user_bia", claimId, { note: "x" }))).toEqual({
        code: "notFound",
      });
    });

    test("a member who neither made the claim nor captains the Team is forbidden, before the status", async () => {
      const t = testConvex(modules);
      const { teamId, anaId, missionId } = await seedWorld(t);
      const claimId = await seedClaim(t, missionId, teamId, anaId, "approved");

      expect(await refusalOf(edit(t, "user_bia", claimId, { note: "x" }))).toEqual({
        code: "forbidden",
      });
    });

    test("an ended Competition is competitionEnded, and one not active is competitionNotActive", async () => {
      const t = testConvex(modules);
      const { competitionId, teamId, biaId, missionId } = await seedWorld(t);
      const claimId = await seedClaim(t, missionId, teamId, biaId, "pending");

      await t.run((ctx) => ctx.db.patch("competitions", competitionId, { status: "registration" }));
      expect(await refusalOf(edit(t, "user_bia", claimId, { note: "x" }))).toEqual({
        code: "competitionNotActive",
      });
      await t.run((ctx) => ctx.db.patch("competitions", competitionId, { status: "ended" }));
      expect(await refusalOf(edit(t, "user_bia", claimId, { note: "x" }))).toEqual({
        code: "competitionEnded",
      });
    });

    test("a claim that is not pending is invalidTransition", async () => {
      const t = testConvex(modules);
      const { teamId, biaId, missionId } = await seedWorld(t);

      for (const status of ["approved", "rejected", "withdrawn"] as const) {
        const claimId = await seedClaim(t, missionId, teamId, biaId, status);
        expect(await refusalOf(edit(t, "user_bia", claimId, { note: "x" }))).toEqual({
          code: "invalidTransition",
        });
      }
    });
  });
});

describe("missionClaims.withdraw", () => {
  test("the creator withdraws a pending claim silently, deleting its Evidence and objects, and the Team may claim again", async () => {
    const t = testConvex(modules);
    const { missionId } = await seedWorld(t);
    const storageIds = await upload(t, "user_bia", 2);
    const claimId = await claim(t, "user_bia", missionId, { storageIds });

    await withdraw(t, "user_bia", claimId);

    expect(await claimOf(t, claimId)).toMatchObject({ status: "withdrawn" });
    expect(await claimEvidence(t, claimId)).toEqual([]);
    for (const storageId of storageIds) expect(await objectExists(t, storageId)).toBe(false);
    expect(await rowsOf(t, "notifications")).toEqual([]);
    expect((await claimOf(t, await claim(t, "user_ana", missionId)))?.status).toBe("pending");
  });

  test("the Captain withdraws a member's claim", async () => {
    const t = testConvex(modules);
    const { missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);

    await withdraw(t, "user_ana", claimId);

    expect((await claimOf(t, claimId))?.status).toBe("withdrawn");
  });

  test("refuses in order: notFound, forbidden, the Competition status, then a claim that is not pending", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId, biaId, missionId } = await seedWorld(t);
    const anasClaim = await seedClaim(t, missionId, teamId, anaId, "pending");
    const approved = await seedClaim(t, missionId, teamId, biaId, "approved");

    expect(await refusalOf(withdraw(t, "user_dan", anasClaim))).toEqual({ code: "notFound" });
    expect(await refusalOf(withdraw(t, "user_bia", anasClaim))).toEqual({ code: "forbidden" });
    expect(await refusalOf(withdraw(t, "user_bia", approved))).toEqual({
      code: "invalidTransition",
    });
    await t.run((ctx) => ctx.db.patch("competitions", competitionId, { status: "ended" }));
    expect(await refusalOf(withdraw(t, "user_ana", anasClaim))).toEqual({
      code: "competitionEnded",
    });
  });
});

describe("missionClaims.get", () => {
  function get(t: TestBackend, clerkUserId: string, claimId: Id<"missionClaims">) {
    return as(t, clerkUserId).query(api.missionClaims.get, { claimId });
  }

  // Bia's pending claim on Sunrise, linking a pending Entry and one that was
  // deleted after linking, with two images of Evidence.
  async function seedPendingClaim(t: TestBackend) {
    const world = await seedWorld(t);
    const live = await seedEntry(t, world.teamId, world.biaId, "pending", NOW - 2 * HOUR);
    const gone = await seedEntry(t, world.teamId, world.biaId, "incomplete", NOW - HOUR);
    const storageIds = await upload(t, "user_bia", 2);
    const claimId = await claim(t, "user_bia", world.missionId, {
      note: "On the roof",
      linkedEntryIds: [live, gone],
      storageIds,
    });
    await t.run((ctx) => ctx.db.patch("entries", gone, { status: "deleted" }));
    const rows = await claimEvidence(t, claimId);
    const evidence = rows.map((row) => ({ evidenceId: row._id, storageId: row.storageId }));
    return { ...world, live, gone, claimId, evidence, evidenceIds: rows.map((row) => row._id) };
  }

  test("the creator sees the claim, its Mission, linked Entries with current statuses and Evidence, and may edit and withdraw", async () => {
    const t = testConvex(modules);
    const { teamId, biaId, missionId, live, gone, claimId, evidence } = await seedPendingClaim(t);

    const view = await get(t, "user_bia", claimId);

    expect(view).toMatchObject({
      claimId,
      missionId,
      missionTitle: "Sunrise",
      teamId,
      timezone: MANUAL.timezone,
      initiator: "team",
      status: "pending",
      note: "On the roof",
      createdBy: biaId,
      createdAt: expect.any(Number),
      linkedEntries: [
        { entryId: live, status: "pending", occurredAt: NOW - 2 * HOUR },
        { entryId: gone, status: "deleted", occurredAt: NOW - HOUR },
      ],
      evidence,
      canEdit: true,
      canWithdraw: true,
      canReview: false,
    });
    expect(view).not.toHaveProperty("points");
  });

  test("a teammate who neither made it nor captains the Team reads it but may not edit; the Captain may", async () => {
    const t = testConvex(modules);
    const { claimId, anaId, teamId, missionId } = await seedPendingClaim(t);
    await t.run((ctx) => ctx.db.patch("missionClaims", claimId, { createdBy: anaId }));
    const bias = await seedClaim(t, missionId, teamId, anaId, "rejected");

    expect(await get(t, "user_bia", claimId)).toMatchObject({ canEdit: false, canWithdraw: false });
    expect(await get(t, "user_ana", claimId)).toMatchObject({ canEdit: true, canWithdraw: true });
    expect(await get(t, "user_ana", bias)).toMatchObject({
      status: "rejected",
      canEdit: false,
      canWithdraw: false,
    });
  });

  test("a Reviewer reads a pending claim with its Evidence, may review it, and sees the points approval awards", async () => {
    const t = testConvex(modules);
    const { claimId, evidence } = await seedPendingClaim(t);

    expect(await get(t, "user_rex", claimId)).toMatchObject({
      evidence,
      canEdit: false,
      canWithdraw: false,
      canReview: true,
      points: 50,
    });
  });

  test("another Team's member, a User with no role and a former member get notFound until it is approved", async () => {
    const t = testConvex(modules);
    const { claimId } = await seedPendingClaim(t);

    for (const user of ["user_dan", "user_eva", "user_lea"]) {
      expect(await refusalOf(get(t, user, claimId))).toEqual({ code: "notFound" });
    }
  });

  test("any signed-in User reads an approved claim, without Evidence unless they may view it", async () => {
    const t = testConvex(modules);
    const { claimId, evidence } = await seedPendingClaim(t);
    await t.run((ctx) => ctx.db.patch("missionClaims", claimId, { status: "approved" }));

    for (const user of ["user_dan", "user_eva"]) {
      const view = await get(t, user, claimId);
      expect(view).toMatchObject({
        status: "approved",
        canEdit: false,
        canWithdraw: false,
        canReview: false,
      });
      expect(view).not.toHaveProperty("evidence");
    }
    expect(await get(t, "user_ana", claimId)).toMatchObject({ evidence });
    expect(await refusalOf(t.query(api.missionClaims.get, { claimId }))).toEqual({
      code: "unauthenticated",
    });
  });

  test("a claim's Evidence opens for the Team and Reviewers only", async () => {
    const t = testConvex(modules);
    const { evidenceIds } = await seedPendingClaim(t);
    const evidenceId = evidenceIds[0]!;

    for (const user of ["user_bia", "user_ana", "user_rex"]) {
      expect(await as(t, user).query(api.evidence.url, { evidenceId })).toEqual(expect.any(String));
    }
    for (const user of ["user_dan", "user_eva"]) {
      expect(await refusalOf(as(t, user).query(api.evidence.url, { evidenceId }))).toEqual({
        code: "forbidden",
      });
    }
  });

  test("nothing is editable or reviewable once the Competition has ended", async () => {
    const t = testConvex(modules);
    const { competitionId, claimId } = await seedPendingClaim(t);
    await t.run((ctx) => ctx.db.patch("competitions", competitionId, { status: "ended" }));

    expect(await get(t, "user_bia", claimId)).toMatchObject({ canEdit: false, canWithdraw: false });
    expect(await get(t, "user_rex", claimId)).toMatchObject({ canReview: false });
  });

  test("a withdrawn claim is reviewable by nobody", async () => {
    const t = testConvex(modules);
    const { claimId } = await seedPendingClaim(t);
    await withdraw(t, "user_bia", claimId);

    expect(await get(t, "user_rex", claimId)).toMatchObject({
      status: "withdrawn",
      canReview: false,
    });
    expect(await get(t, "user_bia", claimId)).not.toHaveProperty("evidence.0");
  });
});

describe("missionClaims.linkableEntries", () => {
  function linkable(
    t: TestBackend,
    clerkUserId: string,
    competitionId: Id<"competitions">,
    extra: { teamId?: Id<"teams">; limit?: number } = {},
  ) {
    return as(t, clerkUserId).query(api.missionClaims.linkableEntries, {
      competitionId,
      limit: 20,
      ...extra,
    });
  }

  test("returns the caller's Team's incomplete, pending and approved Entries, newest first", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, otherTeamId, anaId, danId } = await seedWorld(t);
    const oldest = await seedEntry(t, teamId, anaId, "approved", NOW - 3 * HOUR);
    await seedEntry(t, teamId, anaId, "rejected", NOW - 2.5 * HOUR);
    const middle = await seedEntry(t, teamId, anaId, "incomplete", NOW - 2 * HOUR);
    await seedEntry(t, teamId, anaId, "deleted", NOW - 1.5 * HOUR);
    const newest = await seedEntry(t, teamId, anaId, "pending", NOW - HOUR);
    await seedEntry(t, otherTeamId, danId, "pending", NOW - HOUR / 2);

    const { rows, hasMore } = await linkable(t, "user_bia", competitionId);

    expect(rows).toEqual([
      { entryId: newest, tierLabel: expect.any(String), occurredAt: NOW - HOUR, status: "pending" },
      {
        entryId: middle,
        tierLabel: expect.any(String),
        occurredAt: NOW - 2 * HOUR,
        status: "incomplete",
      },
      {
        entryId: oldest,
        tierLabel: expect.any(String),
        occurredAt: NOW - 3 * HOUR,
        status: "approved",
      },
    ]);
    expect(hasMore).toBe(false);
  });

  test("pages by limit and reports whether more remain", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId } = await seedWorld(t);
    await seedEntry(t, teamId, anaId, "approved", NOW - 3 * HOUR);
    const newest = await seedEntry(t, teamId, anaId, "pending", NOW - HOUR);

    const { rows, hasMore } = await linkable(t, "user_ana", competitionId, { limit: 1 });

    expect(rows.map((row) => row.entryId)).toEqual([newest]);
    expect(hasMore).toBe(true);
  });

  test("a Reviewer names a Team they may review; anyone else naming a Team, or on no Team, is forbidden", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, otherTeamId, anaId } = await seedWorld(t);
    const entryId = await seedEntry(t, teamId, anaId, "approved");

    expect(
      (await linkable(t, "user_rex", competitionId, { teamId })).rows.map((row) => row.entryId),
    ).toEqual([entryId]);
    expect(await refusalOf(linkable(t, "user_dan", competitionId, { teamId }))).toEqual({
      code: "forbidden",
    });
    expect(
      await refusalOf(linkable(t, "user_ana", competitionId, { teamId: otherTeamId })),
    ).toEqual({
      code: "forbidden",
    });
    expect(await refusalOf(linkable(t, "user_eva", competitionId))).toEqual({ code: "forbidden" });
  });
});

describe("Team departures and deletion", () => {
  async function seedClaims(t: TestBackend) {
    const world = await seedWorld(t);
    const storageIds = await upload(t, "user_bia", 2);
    const pending = await claim(t, "user_bia", world.missionId, { storageIds });
    const second = await seedMission(t, world.competitionId, world.miaId);
    const approved = await seedClaim(t, second, world.teamId, world.biaId, "approved");
    return { ...world, storageIds, pending, approved };
  }

  test("soft-deleting a Team withdraws its pending claims silently and deletes their Evidence", async () => {
    const t = testConvex(modules);
    const { teamId, storageIds, pending, approved } = await seedClaims(t);
    const before = (await rowsOf(t, "notifications")).length;

    await as(t, "user_mia").mutation(api.teams.softDelete, { teamId });

    expect((await claimOf(t, pending))?.status).toBe("withdrawn");
    expect((await claimOf(t, approved))?.status).toBe("approved");
    expect(await claimEvidence(t, pending)).toEqual([]);
    for (const storageId of storageIds) expect(await objectExists(t, storageId)).toBe(false);
    const after = await rowsOf(t, "notifications");
    expect(after.slice(before).every((row) => row.event.kind === "teamDeleted")).toBe(true);
  });

  test("a member leaving or being removed leaves the Team's claims untouched", async () => {
    const t = testConvex(modules);
    const { teamId, biaId, storageIds, pending } = await seedClaims(t);
    const caioId = await seedUser(t, "user_caio");
    await seedTeamMember(t, caioId, teamId);

    await as(t, "user_bia").mutation(api.teams.leave, { teamId });
    await as(t, "user_ana").mutation(api.teams.removeMember, { teamId, userId: caioId });

    expect(await claimOf(t, pending)).toMatchObject({ status: "pending", createdBy: biaId });
    expect(await claimEvidence(t, pending)).toHaveLength(2);
    for (const storageId of storageIds) expect(await objectExists(t, storageId)).toBe(true);
  });
});

// ── Review ───────────────────────────────────────────────────────────────────

function seedSystemRole(t: TestBackend, userId: Id<"users">, role: Doc<"systemRoles">["role"]) {
  return t.run((ctx) =>
    ctx.db.insert("systemRoles", { userId, role, createdBy: userId, updatedAt: 1000 }),
  );
}

function approve(
  t: TestBackend,
  clerkUserId: string,
  claimId: Id<"missionClaims">,
  from: "pending" | "rejected" = "pending",
) {
  return as(t, clerkUserId).mutation(api.missionClaims.approve, { claimId, from });
}

function reject(
  t: TestBackend,
  clerkUserId: string,
  claimId: Id<"missionClaims">,
  from: "pending" | "approved" = "pending",
  reason = "No rooftop in the photos",
) {
  return as(t, clerkUserId).mutation(api.missionClaims.reject, { claimId, from, reason });
}

async function totalOf(t: TestBackend, competitionId: Id<"competitions">, teamId: Id<"teams">) {
  const { rows } = await t.query(api.standings.forCompetition, { competitionId });
  return rows.find((row) => row.teamId === teamId)?.total;
}

describe("missionClaims.approve", () => {
  test("approving a pending claim writes one Team-level Award and tells the live roster, with the push queued", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId, biaId, rexId, missionId } = await seedWorld(t);
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, { userId: anaId, pushToken: "ExponentPushToken[ana]" }),
    );
    const claimId = await claim(t, "user_bia", missionId);

    await approve(t, "user_rex", claimId);

    expect(await claimOf(t, claimId)).toMatchObject({
      status: "approved",
      reviewedAt: NOW,
      reviewedBy: rexId,
    });
    const ledger = await rowsOf(t, "ledger");
    expect(ledger).toHaveLength(1);
    expect(ledger[0]).toMatchObject({
      teamId,
      amount: 50,
      source: { kind: "missionClaim", missionClaimId: claimId },
      createdBy: rexId,
    });
    expect(ledger[0]).not.toHaveProperty("userId");
    expect(await totalOf(t, competitionId, teamId)).toBe(50);

    const notifications = await rowsOf(t, "notifications");
    expect(notifications.map((n) => n.userId).sort()).toEqual([anaId, biaId].sort());
    for (const notification of notifications) {
      expect(notification).toMatchObject({
        actorId: rexId,
        event: {
          kind: "missionClaimApproved",
          missionClaimId: claimId,
          missionId,
          teamId,
          amount: 50,
        },
      });
    }
    const pushes = await t.run((ctx) =>
      pushNotifications.getNotificationsForUser(ctx, { userId: anaId }),
    );
    expect(pushes).toHaveLength(1);
  });
});

describe("missionClaims.reject", () => {
  test("rejecting a pending claim stores the trimmed reason and tells the live roster nothing was reversed", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId, biaId, rexId, missionId } = await seedWorld(t);
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, { userId: anaId, pushToken: "ExponentPushToken[ana]" }),
    );
    const claimId = await claim(t, "user_bia", missionId);

    await reject(t, "user_rex", claimId, "pending", "  Too dark  ");

    expect(await claimOf(t, claimId)).toMatchObject({
      status: "rejected",
      rejectionReason: "Too dark",
      reviewedAt: NOW,
      reviewedBy: rexId,
    });
    expect(await rowsOf(t, "ledger")).toEqual([]);
    expect(await totalOf(t, competitionId, teamId)).toBe(0);
    const notifications = await rowsOf(t, "notifications");
    expect(notifications.map((n) => n.userId).sort()).toEqual([anaId, biaId].sort());
    for (const notification of notifications) {
      expect(notification).toMatchObject({
        actorId: rexId,
        event: {
          kind: "missionClaimRejected",
          missionClaimId: claimId,
          missionId,
          teamId,
          reason: "Too dark",
          reversed: false,
        },
      });
    }
    const pushes = await t.run((ctx) =>
      pushNotifications.getNotificationsForUser(ctx, { userId: anaId }),
    );
    expect(pushes).toHaveLength(1);
  });

  test("rejecting an approved claim writes its Reversal and says points were reversed", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, rexId, missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);
    await approve(t, "user_rex", claimId);

    await reject(t, "user_rex", claimId, "approved", "Wrong rooftop");

    const ledger = await rowsOf(t, "ledger");
    expect(ledger).toHaveLength(2);
    expect(ledger[1]).toMatchObject({
      teamId,
      amount: -50,
      reversalOf: ledger[0]!._id,
      reason: "Wrong rooftop",
      source: { kind: "missionClaim", missionClaimId: claimId },
      createdBy: rexId,
    });
    expect(await totalOf(t, competitionId, teamId)).toBe(0);
    const rejected = (await rowsOf(t, "notifications")).filter(
      (n) => n.event.kind === "missionClaimRejected",
    );
    expect(rejected).toHaveLength(2);
    for (const notification of rejected)
      expect(notification.event).toMatchObject({ reversed: true });
  });

  test("a blank or overlong reason is invalidReason", async () => {
    const t = testConvex(modules);
    const { missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);

    expect(await refusalOf(reject(t, "user_rex", claimId, "pending", "   "))).toEqual({
      code: "invalidReason",
    });
    expect(await refusalOf(reject(t, "user_rex", claimId, "pending", "x".repeat(281)))).toEqual({
      code: "invalidReason",
    });
    expect((await claimOf(t, claimId))?.status).toBe("pending");
  });
});

describe("re-approval", () => {
  test("re-approving a rejected claim awards the Mission's current points and clears the reason", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);
    await approve(t, "user_rex", claimId);
    await reject(t, "user_rex", claimId, "approved");
    await t.run((ctx) => ctx.db.patch("missions", missionId, { points: 80 }));

    await approve(t, "user_rex", claimId, "rejected");

    const row = await claimOf(t, claimId);
    expect(row).toMatchObject({ status: "approved" });
    expect(row).not.toHaveProperty("rejectionReason");
    expect((await rowsOf(t, "ledger")).map((r) => r.amount)).toEqual([50, -50, 80]);
    expect(await totalOf(t, competitionId, teamId)).toBe(80);
    const approved = (await rowsOf(t, "notifications")).filter(
      (n) => n.event.kind === "missionClaimApproved",
    );
    expect(approved.slice(-2).map((n) => n.event)).toEqual([
      expect.objectContaining({ amount: 80 }),
      expect.objectContaining({ amount: 80 }),
    ]);
  });

  test("re-approval re-checks the completion limit against the Team's other approved claims", async () => {
    const t = testConvex(modules);
    const { teamId, anaId, missionId } = await seedWorld(t);
    const rejectedId = await seedClaim(t, missionId, teamId, anaId, "rejected");
    const claimId = await claim(t, "user_bia", missionId);
    await approve(t, "user_rex", claimId);

    expect(await refusalOf(approve(t, "user_rex", rejectedId, "rejected"))).toEqual({
      code: "completionLimitReached",
    });
    expect((await claimOf(t, rejectedId))?.status).toBe("rejected");

    await t.run((ctx) => ctx.db.patch("missions", missionId, { maxCompletionsPerTeam: null }));
    await approve(t, "user_rex", rejectedId, "rejected");
    expect((await claimOf(t, rejectedId))?.status).toBe("approved");
  });
});

describe("review refusals", () => {
  test("a stale from is invalidTransition for every step", async () => {
    const t = testConvex(modules);
    const { missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);

    expect(await refusalOf(approve(t, "user_rex", claimId, "rejected"))).toEqual({
      code: "invalidTransition",
    });
    expect(await refusalOf(reject(t, "user_rex", claimId, "approved"))).toEqual({
      code: "invalidTransition",
    });
    await approve(t, "user_rex", claimId);
    expect(await refusalOf(approve(t, "user_rex", claimId, "pending"))).toEqual({
      code: "invalidTransition",
    });
    expect(await refusalOf(reject(t, "user_rex", claimId, "pending"))).toEqual({
      code: "invalidTransition",
    });
    await reject(t, "user_rex", claimId, "approved");
    expect(await refusalOf(reject(t, "user_rex", claimId, "approved"))).toEqual({
      code: "invalidTransition",
    });
  });

  test("a withdrawn claim is invalidTransition", async () => {
    const t = testConvex(modules);
    const { missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);
    await withdraw(t, "user_bia", claimId);

    expect(await refusalOf(approve(t, "user_rex", claimId))).toEqual({ code: "invalidTransition" });
    expect(await refusalOf(reject(t, "user_rex", claimId))).toEqual({ code: "invalidTransition" });
  });

  test("a claim on a closed Mission is still reviewed", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);
    await t.run((ctx) => ctx.db.patch("missions", missionId, { status: "closed" }));

    await approve(t, "user_rex", claimId);

    expect(await totalOf(t, competitionId, teamId)).toBe(50);
  });

  test("review on an ended Competition is competitionEnded, and on one not active competitionNotActive", async () => {
    const t = testConvex(modules);
    const { competitionId, missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);

    await t.run((ctx) => ctx.db.patch("competitions", competitionId, { status: "ended" }));
    expect(await refusalOf(approve(t, "user_rex", claimId))).toEqual({ code: "competitionEnded" });
    expect(await refusalOf(reject(t, "user_rex", claimId))).toEqual({ code: "competitionEnded" });
    await t.run((ctx) => ctx.db.patch("competitions", competitionId, { status: "registration" }));
    expect(await refusalOf(approve(t, "user_rex", claimId))).toEqual({
      code: "competitionNotActive",
    });
  });

  test("Team members and managers on the claim's Team are forbidden; an Admin on it may review", async () => {
    const t = testConvex(modules);
    const { teamId, rexId, missionId } = await seedWorld(t);
    // Rex reviews, and also plays for Night Owls.
    await seedTeamMember(t, rexId, teamId);
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    await seedTeamMember(t, adminId, teamId);
    const claimId = await claim(t, "user_bia", missionId);

    for (const caller of ["user_rex", "user_ana"]) {
      expect(await refusalOf(approve(t, caller, claimId))).toEqual({ code: "forbidden" });
      expect(await refusalOf(reject(t, caller, claimId))).toEqual({ code: "forbidden" });
    }
    expect(await refusalOf(approve(t, "user_dan", claimId))).toEqual({ code: "notFound" });

    await approve(t, "user_admin", claimId);
    expect((await claimOf(t, claimId))?.status).toBe("approved");
  });
});

type RecordFields = { note?: string; linkedEntryIds?: Id<"entries">[] };

function record(
  t: TestBackend,
  clerkUserId: string,
  missionId: Id<"missions">,
  teamId: Id<"teams">,
  fields: RecordFields = {},
) {
  return as(t, clerkUserId).mutation(api.missionClaims.record, {
    missionId,
    teamId,
    note: "Seen on the roof at dawn",
    linkedEntryIds: [],
    ...fields,
  });
}

describe("missionClaims.record", () => {
  test("a Reviewer records an approved claim for a Team: one Award, and missionClaimApproved to its live roster", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId, biaId, rexId, missionId } = await seedWorld(t);
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, { userId: anaId, pushToken: "ExponentPushToken[ana]" }),
    );
    const entryId = await seedEntry(t, teamId, biaId, "approved");

    const claimId = await record(t, "user_rex", missionId, teamId, {
      note: "  Seen on the roof  ",
      linkedEntryIds: [entryId, entryId],
    });

    expect(await claimOf(t, claimId)).toMatchObject({
      missionId,
      teamId,
      competitionId,
      initiator: "reviewer",
      status: "approved",
      note: "Seen on the roof",
      linkedEntryIds: [entryId],
      createdBy: rexId,
      reviewedBy: rexId,
      reviewedAt: NOW,
    });
    const ledger = await rowsOf(t, "ledger");
    expect(ledger).toHaveLength(1);
    expect(ledger[0]).toMatchObject({
      amount: 50,
      source: { kind: "missionClaim", missionClaimId: claimId },
      createdBy: rexId,
    });
    expect(await totalOf(t, competitionId, teamId)).toBe(50);
    const notifications = await rowsOf(t, "notifications");
    expect(notifications.map((n) => n.userId).sort()).toEqual([anaId, biaId].sort());
    for (const notification of notifications) {
      expect(notification).toMatchObject({
        actorId: rexId,
        event: { kind: "missionClaimApproved", missionClaimId: claimId, teamId, amount: 50 },
      });
    }
    const pushes = await t.run((ctx) =>
      pushNotifications.getNotificationsForUser(ctx, { userId: anaId }),
    );
    expect(pushes).toHaveLength(1);
    expect(await rowsOf(t, "evidence")).toEqual([]);
  });

  test("recording is allowed on a closed Mission", async () => {
    const t = testConvex(modules);
    const { competitionId, otherTeamId, miaId } = await seedWorld(t);
    const closedId = await seedMission(t, competitionId, miaId, { status: "closed", points: 30 });

    await record(t, "user_rex", closedId, otherTeamId);

    expect(await totalOf(t, competitionId, otherTeamId)).toBe(30);
  });

  describe("refusals, in order", () => {
    test("a missing Mission is notFound", async () => {
      const t = testConvex(modules);
      const { teamId, missionId } = await seedWorld(t);
      await t.run((ctx) => ctx.db.delete("missions", missionId));

      expect(await refusalOf(record(t, "user_rex", missionId, teamId))).toEqual({
        code: "notFound",
      });
    });

    test("without review on the Team is forbidden: a Player, a Reviewer on that Team; an Admin on it may", async () => {
      const t = testConvex(modules);
      const { competitionId, teamId, rexId, missionId } = await seedWorld(t);
      await seedTeamMember(t, rexId, teamId);
      const adminId = await seedUser(t, "user_admin");
      await seedSystemRole(t, adminId, "admin");
      await seedTeamMember(t, adminId, teamId);

      for (const caller of ["user_rex", "user_ana", "user_dan", "user_eva"]) {
        expect(await refusalOf(record(t, caller, missionId, teamId))).toEqual({
          code: "forbidden",
        });
      }
      await record(t, "user_admin", missionId, teamId);
      expect(await totalOf(t, competitionId, teamId)).toBe(50);
    });

    test("a soft-deleted Team, or one of another Competition, is notFound", async () => {
      const t = testConvex(modules);
      const { ownerId, otherTeamId, missionId } = await seedWorld(t);
      await t.run((ctx) => ctx.db.patch("teams", otherTeamId, { deletedAt: 2000 }));
      const elsewhere = await seedCompetition(t, ownerId, "active", MANUAL);
      const foreignTeamId = await seedTeam(t, elsewhere, ownerId, "Elsewhere");
      const adminId = await seedUser(t, "user_admin");
      await seedSystemRole(t, adminId, "admin");

      expect(await refusalOf(record(t, "user_rex", missionId, otherTeamId))).toEqual({
        code: "notFound",
      });
      expect(await refusalOf(record(t, "user_admin", missionId, foreignTeamId))).toEqual({
        code: "notFound",
      });
    });

    test("an ended Competition is competitionEnded, and one not active competitionNotActive", async () => {
      const t = testConvex(modules);
      const { competitionId, teamId, missionId } = await seedWorld(t);

      await t.run((ctx) => ctx.db.patch("competitions", competitionId, { status: "ended" }));
      expect(await refusalOf(record(t, "user_rex", missionId, teamId))).toEqual({
        code: "competitionEnded",
      });
      await t.run((ctx) => ctx.db.patch("competitions", competitionId, { status: "registration" }));
      expect(await refusalOf(record(t, "user_rex", missionId, teamId))).toEqual({
        code: "competitionNotActive",
      });
    });

    test("a draft Mission is invalidTransition, before the note", async () => {
      const t = testConvex(modules);
      const { competitionId, teamId, miaId } = await seedWorld(t);
      const draftId = await seedMission(t, competitionId, miaId, { status: "draft" });

      expect(await refusalOf(record(t, "user_rex", draftId, teamId, { note: "" }))).toEqual({
        code: "invalidTransition",
      });
    });

    test("a blank or overlong note is invalidReason, before the limit", async () => {
      const t = testConvex(modules);
      const { teamId, anaId, missionId } = await seedWorld(t);
      await seedClaim(t, missionId, teamId, anaId, "approved");

      expect(await refusalOf(record(t, "user_rex", missionId, teamId, { note: "  " }))).toEqual({
        code: "invalidReason",
      });
      expect(
        await refusalOf(record(t, "user_rex", missionId, teamId, { note: "x".repeat(201) })),
      ).toEqual({
        code: "invalidReason",
      });
    });

    test("a Team at its limit is completionLimitReached, before the links", async () => {
      const t = testConvex(modules);
      const { teamId, otherTeamId, anaId, danId, missionId } = await seedWorld(t);
      await seedClaim(t, missionId, teamId, anaId, "approved");
      const foreign = await seedEntry(t, otherTeamId, danId, "approved");

      expect(
        await refusalOf(record(t, "user_rex", missionId, teamId, { linkedEntryIds: [foreign] })),
      ).toEqual({
        code: "completionLimitReached",
      });
    });

    test("another Team's or a rejected Entry is invalidLinkedEntry", async () => {
      const t = testConvex(modules);
      const { teamId, otherTeamId, anaId, danId, missionId } = await seedWorld(t);
      const foreign = await seedEntry(t, otherTeamId, danId, "approved");
      const rejected = await seedEntry(t, teamId, anaId, "rejected");

      for (const entryId of [foreign, rejected]) {
        expect(
          await refusalOf(record(t, "user_rex", missionId, teamId, { linkedEntryIds: [entryId] })),
        ).toEqual({
          code: "invalidLinkedEntry",
        });
      }
      expect(await rowsOf(t, "missionClaims")).toEqual([]);
    });
  });
});

describe("missionClaims.reviewQueue", () => {
  function queue(
    t: TestBackend,
    clerkUserId: string,
    competitionId: Id<"competitions">,
    limit = 20,
  ) {
    return as(t, clerkUserId).query(api.missionClaims.reviewQueue, { competitionId, limit });
  }

  // Pending claims, oldest first: Early Birds on Sunrise (one linked Entry, no
  // Evidence), then Night Owls on Moonrise (two linked Entries, three images).
  // Reviewed and withdrawn claims, and another Competition's, stay out.
  async function seedQueue(t: TestBackend) {
    const world = await seedWorld(t);
    const { competitionId, miaId, teamId, otherTeamId, anaId, biaId, danId, missionId } = world;
    const moonriseId = await seedMission(t, competitionId, miaId, { title: "Moonrise" });
    const danEntry = await seedEntry(t, otherTeamId, danId, "pending");
    const birdsClaim = await claim(t, "user_dan", missionId, { linkedEntryIds: [danEntry] });
    const owlEntries = [
      await seedEntry(t, teamId, anaId, "pending"),
      await seedEntry(t, teamId, biaId, "approved"),
    ];
    const owlsClaim = await claim(t, "user_bia", moonriseId, {
      linkedEntryIds: owlEntries,
      storageIds: await upload(t, "user_bia", 3),
    });
    await seedClaim(t, missionId, teamId, anaId, "approved");
    await seedClaim(t, missionId, teamId, anaId, "rejected");
    await seedClaim(t, missionId, teamId, anaId, "withdrawn");
    const elsewhere = await seedCompetition(t, world.ownerId, "active", MANUAL);
    const elsewhereTeam = await seedTeam(t, elsewhere, world.ownerId, "Elsewhere");
    const elsewhereMission = await seedMission(t, elsewhere, miaId);
    await seedClaim(t, elsewhereMission, elsewhereTeam, world.ownerId, "pending");
    return { ...world, moonriseId, birdsClaim, owlsClaim };
  }

  test("a Reviewer sees the Competition's pending claims oldest first, each with its Team, Mission, points and counts", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, otherTeamId, missionId, moonriseId, birdsClaim, owlsClaim } =
      await seedQueue(t);

    expect(await queue(t, "user_rex", competitionId)).toEqual({
      rows: [
        {
          claimId: birdsClaim,
          missionId,
          missionTitle: "Sunrise",
          points: 50,
          team: { teamId: otherTeamId, name: "Early Birds" },
          createdAt: expect.any(Number),
          linkedEntryCount: 1,
          evidenceCount: 0,
        },
        {
          claimId: owlsClaim,
          missionId: moonriseId,
          missionTitle: "Moonrise",
          points: 50,
          team: { teamId, name: "Night Owls" },
          createdAt: expect.any(Number),
          linkedEntryCount: 2,
          evidenceCount: 3,
        },
      ],
      hasMore: false,
    });
  });

  test("pages by limit and reports whether more remain", async () => {
    const t = testConvex(modules);
    const { competitionId, birdsClaim } = await seedQueue(t);

    const page = await queue(t, "user_mia", competitionId, 1);

    expect(page.rows.map((row) => row.claimId)).toEqual([birdsClaim]);
    expect(page.hasMore).toBe(true);
  });

  test("a Reviewer on a Team never sees its claims; an Admin on a Team sees every claim", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, rexId, birdsClaim, owlsClaim } = await seedQueue(t);
    await seedTeamMember(t, rexId, teamId);
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    await seedTeamMember(t, adminId, teamId);

    expect((await queue(t, "user_rex", competitionId)).rows.map((row) => row.claimId)).toEqual([
      birdsClaim,
    ]);
    expect((await queue(t, "user_admin", competitionId)).rows.map((row) => row.claimId)).toEqual([
      birdsClaim,
      owlsClaim,
    ]);
  });

  test("a Player or a User with no role is forbidden", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedQueue(t);

    for (const caller of ["user_ana", "user_eva"]) {
      expect(await refusalOf(queue(t, caller, competitionId))).toEqual({ code: "forbidden" });
    }
  });
});

describe("Ledger rows of a MissionClaim", () => {
  test("carry the Mission's current title and link to the claim, on the Team's and the Competition's Ledger", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, missionId } = await seedWorld(t);
    const claimId = await claim(t, "user_bia", missionId);
    await approve(t, "user_rex", claimId);
    await reject(t, "user_rex", claimId, "approved");
    // A title edit shows on every row, the Reversal's included.
    await t.run((ctx) => ctx.db.patch("missions", missionId, { title: "Sunrise, rooftop" }));

    const team = await as(t, "user_eva").query(api.ledger.listForTeam, { teamId, limit: 10 });
    const competition = await as(t, "user_mia").query(api.ledger.listForCompetition, {
      competitionId,
      limit: 10,
    });

    for (const rows of [team.rows, competition.rows]) {
      expect(rows).toHaveLength(2);
      for (const row of rows) {
        expect(row).toMatchObject({
          sourceKind: "missionClaim",
          label: "Sunrise, rooftop",
          href: `missions/${missionId}/claims/${claimId}`,
        });
      }
    }
  });
});
