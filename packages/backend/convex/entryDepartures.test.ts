import { type Configuration } from "@urban-legends/domain";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { api, internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { PRESETS } from "./presets";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

const modules = import.meta.glob("./**/*.*s");

// Recording and fulfilling notify, and every push send schedules the
// component's coordinator; timers are faked and never advanced, so no push
// reaches `fetch`.
const fetchStub = vi.fn(() => Promise.reject(new Error("no network in tests")));

// Inside the seeded scoring window: Friday 2023-11-17, 22:13 UTC.
const NOW = 1_700_000_000_000 + 3 * DAY();
const STARTS_AT = 1_700_000_000_000;
const ENDS_AT = 1_700_600_000_000;

function DAY() {
  return 24 * 60 * 60 * 1000;
}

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

// Seed helpers stay in this file: a non-test module under convex/ would be
// bundled by Convex.
function seedUser(t: TestBackend, clerkUserId: string, firstName?: string) {
  return t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId,
      clerkUpdatedAt: 1000,
      updatedAt: 1000,
      ...(firstName !== undefined && { firstName }),
    }),
  );
}

// No Caps unless a test asks for them, so tests that record several Entries
// don't trip the presets' daily Cap.
const NO_CAPS: Configuration = { ...PRESETS["2026"].config, caps: [] };

function seedCompetition(
  t: TestBackend,
  createdBy: Id<"users">,
  status: Doc<"competitions">["status"],
  config: Configuration = NO_CAPS,
) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name: `Urban Legends ${status}`,
      description: "The annual run.",
      status,
      startsAt: STARTS_AT,
      endsAt: ENDS_AT,
      registrationOpensAt: 1_699_000_000_000,
      registrationClosesAt: 1_699_900_000_000,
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
  extra: { deletedAt?: number } = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("teams", {
      competitionId,
      name,
      joinPolicy: "open",
      createdBy,
      updatedAt: 1000,
      ...extra,
    }),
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

function as(t: TestBackend, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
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
  Table extends "entries" | "participations" | "evidence" | "notifications" | "ledger",
>(t: TestBackend, table: Table) {
  return t.run((ctx) => ctx.db.query(table).collect());
}

// An `active` Competition with the Team Night Owls: Ana (its Captain), Bia and
// Caio. Dan is on Early Birds; Eva holds nothing in the Competition.
async function seedWorld(
  t: TestBackend,
  {
    status = "active",
    config = NO_CAPS,
  }: { status?: Doc<"competitions">["status"]; config?: Configuration } = {},
) {
  const ownerId = await seedUser(t, "user_owner");
  const competitionId = await seedCompetition(t, ownerId, status, config);
  const teamId = await seedTeam(t, competitionId, ownerId, "Night Owls");
  const anaId = await seedUser(t, "user_ana", "Ana");
  const biaId = await seedUser(t, "user_bia", "Bia");
  const caioId = await seedUser(t, "user_caio", "Caio");
  await seedTeamMember(t, anaId, teamId, { role: "captain" });
  await seedTeamMember(t, biaId, teamId);
  await seedTeamMember(t, caioId, teamId);
  const otherTeamId = await seedTeam(t, competitionId, ownerId, "Early Birds");
  const danId = await seedUser(t, "user_dan", "Dan");
  await seedTeamMember(t, danId, otherTeamId);
  const evaId = await seedUser(t, "user_eva", "Eva");
  return { ownerId, competitionId, teamId, otherTeamId, anaId, biaId, caioId, danId, evaId };
}

const AN_HOUR_AGO = NOW - 60 * 60 * 1000;

async function record(
  t: TestBackend,
  clerkUserId: string,
  competitionId: Id<"competitions">,
  fields: Partial<{
    tier: string;
    occurredAt: number;
    description: string;
    roster: Id<"users">[];
    storageIds: Id<"_storage">[];
  }> = {},
) {
  const storageIds = fields.storageIds ?? (await upload(t, clerkUserId));
  return as(t, clerkUserId).mutation(api.entries.create, {
    competitionId,
    tier: "regular",
    occurredAt: AN_HOUR_AGO,
    roster: [],
    ...fields,
    storageIds,
  });
}

const AUTO: Configuration = { ...NO_CAPS, review: { entries: "auto", missionClaims: "manual" } };

function fulfil(
  t: TestBackend,
  clerkUserId: string,
  entryId: Id<"entries">,
  storageIds: Id<"_storage">[],
) {
  return as(t, clerkUserId).mutation(api.entries.fulfil, { entryId, storageIds });
}

function entryOf(t: TestBackend, entryId: Id<"entries">) {
  return t.run(async (ctx) => (await ctx.db.get(entryId))!);
}

function participantsOf(t: TestBackend, entryId: Id<"entries">) {
  return t.run(async (ctx) =>
    (
      await ctx.db
        .query("participations")
        .withIndex("by_entry", (q) => q.eq("entryId", entryId))
        .collect()
    ).map((p) => p.userId),
  );
}

function kindsAddedSince(t: TestBackend, before: number) {
  return t.run(async (ctx) =>
    (await ctx.db.query("notifications").collect()).slice(before).map((row) => row.event.kind),
  );
}

describe("teams.leave", () => {
  test("drops the leaver's unfulfilled Participations, deletes the open Entries they created and keeps their fulfilled ones", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId, biaId, caioId } = await seedWorld(t);
    // Ana's Entry waits only on Bia: her leaving makes it pending.
    const waitingId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    await fulfil(t, "user_caio", waitingId, await upload(t, "user_caio"));
    // Bia already fulfilled this one: her part stays.
    const fulfilledId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    const biaEvidence = await upload(t, "user_bia");
    await fulfil(t, "user_bia", fulfilledId, biaEvidence);
    // Bia created this one: it is deleted with everyone's Evidence.
    const biaOwn = await upload(t, "user_bia", 2);
    const createdId = await record(t, "user_bia", competitionId, {
      roster: [caioId],
      storageIds: biaOwn,
    });
    const before = (await rowsOf(t, "notifications")).length;

    await as(t, "user_bia").mutation(api.teams.leave, { teamId });

    expect(await participantsOf(t, waitingId)).toEqual([anaId, caioId]);
    expect((await entryOf(t, waitingId)).status).toBe("pending");
    expect(await participantsOf(t, fulfilledId)).toEqual([anaId, biaId, caioId]);
    expect((await entryOf(t, fulfilledId)).status).toBe("incomplete");
    expect(await objectExists(t, biaEvidence[0]!)).toBe(true);
    expect(await entryOf(t, createdId)).toMatchObject({
      status: "deleted",
      deletedAt: NOW,
      deletedBy: biaId,
    });
    for (const storageId of biaOwn) expect(await objectExists(t, storageId)).toBe(false);
    // Only the Captain's memberLeft: the Entry changes are silent.
    expect(await kindsAddedSince(t, before)).toEqual(["memberLeft"]);
  });
});

describe("teams.removeMember", () => {
  test("under auto review, removing the last unfulfilled member approves the Entry, credited to the Captain", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, anaId, biaId, caioId } = await seedWorld(t, { config: AUTO });
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    await fulfil(t, "user_bia", entryId, await upload(t, "user_bia"));
    const caioOwn = await upload(t, "user_caio");
    const createdId = await record(t, "user_caio", competitionId, {
      roster: [anaId],
      storageIds: caioOwn,
    });

    await as(t, "user_ana").mutation(api.teams.removeMember, { teamId, userId: caioId });

    expect(await participantsOf(t, entryId)).toEqual([anaId, biaId]);
    expect(await entryOf(t, entryId)).toMatchObject({ status: "approved" });
    expect(await entryOf(t, entryId)).not.toHaveProperty("reviewedBy");
    // Scored against the Team without Caio, and credited to the Captain's act.
    const ledger = await rowsOf(t, "ledger");
    expect(ledger.map((row) => [row.userId, row.createdBy])).toEqual([
      [anaId, anaId],
      [biaId, anaId],
    ]);
    expect(ledger[0]!.basis).toMatchObject({ fulfilledCount: 2, teamSize: 2 });
    expect(await entryOf(t, createdId)).toMatchObject({ status: "deleted", deletedBy: anaId });
    expect(await objectExists(t, caioOwn[0]!)).toBe(false);
  });
});

describe("teams.softDelete", () => {
  test("deletes the Team's open Entries with their Evidence, and leaves its approved ones alone", async () => {
    const t = testConvex(modules);
    const { ownerId, competitionId, teamId, biaId } = await seedWorld(t);
    await seedCompetitionRole(t, ownerId, competitionId, "competition_manager");
    const pendingEvidence = await upload(t, "user_ana");
    const pendingId = await record(t, "user_ana", competitionId, { storageIds: pendingEvidence });
    const incompleteId = await record(t, "user_ana", competitionId, { roster: [biaId] });
    const approvedEvidence = await upload(t, "user_ana");
    const approvedId = await record(t, "user_ana", competitionId, { storageIds: approvedEvidence });
    await t.run((ctx) => ctx.db.patch(approvedId, { status: "approved" }));
    const otherTeamEntryId = await record(t, "user_dan", competitionId);
    const before = (await rowsOf(t, "notifications")).length;

    await as(t, "user_owner").mutation(api.teams.softDelete, { teamId });

    for (const entryId of [pendingId, incompleteId]) {
      expect(await entryOf(t, entryId)).toMatchObject({
        status: "deleted",
        deletedAt: NOW,
        deletedBy: ownerId,
      });
    }
    expect(await objectExists(t, pendingEvidence[0]!)).toBe(false);
    expect((await entryOf(t, approvedId)).status).toBe("approved");
    expect(await objectExists(t, approvedEvidence[0]!)).toBe(true);
    expect((await entryOf(t, otherTeamEntryId)).status).toBe("pending");
    expect(await kindsAddedSince(t, before)).toEqual(["teamDeleted", "teamDeleted", "teamDeleted"]);
  });

  test("a solo Captain's leave disbands the Team and deletes its open Entries, deletedBy the Captain", async () => {
    const t = testConvex(modules);
    const { competitionId, otherTeamId, danId } = await seedWorld(t);
    await t.run(async (ctx) => {
      const [stint] = await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", otherTeamId))
        .collect();
      await ctx.db.patch(stint!._id, { role: "captain" });
    });
    const entryId = await record(t, "user_dan", competitionId);

    await as(t, "user_dan").mutation(api.teams.leave, { teamId: otherTeamId });

    expect(await entryOf(t, entryId)).toMatchObject({ status: "deleted", deletedBy: danId });
  });
});

describe("users.deleteFromClerk", () => {
  function deleteUser(t: TestBackend, clerkUserId: string) {
    return t.mutation(internal.users.deleteFromClerk, { clerkUserId });
  }

  function pendingUploadsOf(t: TestBackend, userId: Id<"users">) {
    return t.run((ctx) =>
      ctx.db
        .query("pendingUploads")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
    );
  }

  test("drops a Deleted User's open Participations, deletes the open Entries they created with deletedBy absent, and keeps approved ones", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId, caioId } = await seedWorld(t);
    const waitingId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    await fulfil(t, "user_caio", waitingId, await upload(t, "user_caio"));
    const fulfilledId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    await fulfil(t, "user_bia", fulfilledId, await upload(t, "user_bia"));
    const biaOwn = await upload(t, "user_bia");
    const createdId = await record(t, "user_bia", competitionId, {
      roster: [anaId],
      storageIds: biaOwn,
    });
    const approvedEvidence = await upload(t, "user_bia");
    const approvedId = await record(t, "user_ana", competitionId, { roster: [biaId] });
    await fulfil(t, "user_bia", approvedId, approvedEvidence);
    await t.run((ctx) => ctx.db.patch(approvedId, { status: "approved" }));
    const before = (await rowsOf(t, "notifications")).length;

    expect(await deleteUser(t, "user_bia")).toBe("deleted");

    expect(await participantsOf(t, waitingId)).toEqual([anaId, caioId]);
    expect((await entryOf(t, waitingId)).status).toBe("pending");
    // A fulfilled Participation still counts at approval.
    expect(await participantsOf(t, fulfilledId)).toEqual([anaId, biaId, caioId]);
    const created = await entryOf(t, createdId);
    expect(created).toMatchObject({ status: "deleted", deletedAt: NOW });
    expect(created).not.toHaveProperty("deletedBy");
    expect(await objectExists(t, biaOwn[0]!)).toBe(false);
    expect(await participantsOf(t, approvedId)).toEqual([anaId, biaId]);
    expect((await entryOf(t, approvedId)).status).toBe("approved");
    expect(await objectExists(t, approvedEvidence[0]!)).toBe(true);
    // The Teams leg's memberLeft to the Captain; the Entries leg is silent.
    expect(await kindsAddedSince(t, before)).toEqual(["memberLeft"]);
  });

  test("under auto review, a Deleted User who was the last unfulfilled member leaves the Entry approved", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId } = await seedWorld(t, { config: AUTO });
    const entryId = await record(t, "user_ana", competitionId, { roster: [biaId] });

    await deleteUser(t, "user_bia");

    expect(await entryOf(t, entryId)).toMatchObject({ status: "approved" });
    expect(await entryOf(t, entryId)).not.toHaveProperty("reviewedBy");
    // No actor: the ledger credits the departure to the Deleted User.
    expect((await rowsOf(t, "ledger")).map((row) => [row.userId, row.createdBy])).toEqual([
      [anaId, biaId],
    ]);
  });

  test("a solo Captain's deletion disbands the Team and deletes its open Entries with deletedBy absent", async () => {
    const t = testConvex(modules);
    const { competitionId, otherTeamId } = await seedWorld(t);
    await t.run(async (ctx) => {
      const [stint] = await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", otherTeamId))
        .collect();
      await ctx.db.patch(stint!._id, { role: "captain" });
    });
    const entryId = await record(t, "user_dan", competitionId);

    await deleteUser(t, "user_dan");

    const entry = await entryOf(t, entryId);
    expect(entry.status).toBe("deleted");
    expect(entry).not.toHaveProperty("deletedBy");
  });

  test("purges the User's pendingUploads rows and objects", async () => {
    const t = testConvex(modules);
    const { biaId } = await seedWorld(t);
    const unattached = await upload(t, "user_bia", 2);
    const anas = await upload(t, "user_ana");

    await deleteUser(t, "user_bia");

    expect(await pendingUploadsOf(t, biaId)).toEqual([]);
    for (const storageId of unattached) expect(await objectExists(t, storageId)).toBe(false);
    expect(await objectExists(t, anas[0]!)).toBe(true);
  });

  test("leaves the open Entries of an ended Competition untouched, but still purges pendingUploads", async () => {
    const t = testConvex(modules);
    const { competitionId, anaId, biaId, caioId } = await seedWorld(t);
    const waitingId = await record(t, "user_ana", competitionId, { roster: [biaId, caioId] });
    const biaOwn = await upload(t, "user_bia");
    const createdId = await record(t, "user_bia", competitionId, {
      roster: [caioId],
      storageIds: biaOwn,
    });
    const unattached = await upload(t, "user_bia");
    await t.run((ctx) => ctx.db.patch(competitionId, { status: "ended" }));

    await deleteUser(t, "user_bia");

    expect(await participantsOf(t, waitingId)).toEqual([anaId, biaId, caioId]);
    expect((await entryOf(t, createdId)).status).toBe("incomplete");
    expect(await objectExists(t, biaOwn[0]!)).toBe(true);
    expect(await pendingUploadsOf(t, biaId)).toEqual([]);
    expect(await objectExists(t, unattached[0]!)).toBe(false);
  });
});
