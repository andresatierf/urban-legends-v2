import { makeFunctionReference } from "convex/server";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { api, internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import crons from "./crons";
import { consumeUploads } from "./evidence";
import { PRESETS } from "./presets";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

const modules = import.meta.glob("./**/*.*s");

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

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
) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name: `Urban Legends ${status}`,
      description: "The annual run.",
      status,
      startsAt: 1_700_000_000_000,
      endsAt: 1_700_600_000_000,
      registrationOpensAt: 1_699_000_000_000,
      registrationClosesAt: 1_699_900_000_000,
      config: PRESETS["2026"].config,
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
  extra: { leftAt?: number } = {},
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

function seedSystemRole(t: TestBackend, userId: Id<"users">, role: Doc<"systemRoles">["role"]) {
  return t.run((ctx) =>
    ctx.db.insert("systemRoles", { userId, role, createdBy: userId, updatedAt: 1000 }),
  );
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

async function refusalOf(promise: Promise<unknown>) {
  const error = await promise.then(
    () => undefined,
    (thrown: unknown) => thrown,
  );
  expect(error).toBeInstanceOf(ConvexError);
  return (error as ConvexError<{ code: string }>).data;
}

// A Competition in `status` with one Team, its member, and a signed-in User who
// holds nothing in it.
async function seedWorld(t: TestBackend, status: Doc<"competitions">["status"] = "active") {
  const ownerId = await seedUser(t, "user_owner");
  const competitionId = await seedCompetition(t, ownerId, status);
  const teamId = await seedTeam(t, competitionId, ownerId, "Night Owls");
  const memberId = await seedUser(t, "user_member");
  await seedTeamMember(t, memberId, teamId);
  const strangerId = await seedUser(t, "user_stranger");
  return { ownerId, competitionId, teamId, memberId, strangerId };
}

describe("evidence.generateUploadUrl", () => {
  test("a live TeamMember of an active Competition gets an upload URL", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    const url = await as(t, "user_member").mutation(api.evidence.generateUploadUrl, {
      competitionId,
    });

    expect(url).toMatch(/^https:\/\//);
  });

  test("takes the context the apps' call hook sends with every call", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    await expect(
      as(t, "user_member").mutation(api.evidence.generateUploadUrl, {
        competitionId,
        _client: { session_id: "session_1", platform: "web", release: "0123456789ab" },
      }),
    ).resolves.toMatch(/^https:/);
  });

  test("refuses a signed-out caller", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    expect(await refusalOf(t.mutation(api.evidence.generateUploadUrl, { competitionId }))).toEqual({
      code: "unauthenticated",
    });
  });

  test("refuses anyone without a live stint in the Competition, Reviewers and Admins included", async () => {
    const t = testConvex(modules);
    const { competitionId, teamId, strangerId } = await seedWorld(t);
    const leaverId = await seedUser(t, "user_leaver");
    await seedTeamMember(t, leaverId, teamId, { leftAt: 2000 });
    const reviewerId = await seedUser(t, "user_reviewer");
    await seedCompetitionRole(t, reviewerId, competitionId, "reviewer");
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    // A live stint elsewhere grants nothing here.
    const elsewhere = await seedCompetition(t, strangerId, "active");
    await seedTeamMember(t, strangerId, await seedTeam(t, elsewhere, strangerId, "Elsewhere"));

    for (const caller of ["user_stranger", "user_leaver", "user_reviewer", "user_admin"]) {
      expect(
        await refusalOf(as(t, caller).mutation(api.evidence.generateUploadUrl, { competitionId })),
      ).toEqual({
        code: "forbidden",
      });
    }
  });

  test("refuses a stint on a soft-deleted Team as notFound", async () => {
    const t = testConvex(modules);
    const { ownerId, competitionId } = await seedWorld(t);
    const ghostId = await seedUser(t, "user_ghost");
    await seedTeamMember(
      t,
      ghostId,
      await seedTeam(t, competitionId, ownerId, "Gone", { deletedAt: 1500 }),
    );

    expect(
      await refusalOf(
        as(t, "user_ghost").mutation(api.evidence.generateUploadUrl, { competitionId }),
      ),
    ).toEqual({
      code: "notFound",
    });
  });

  test("refuses an ended Competition, then any other status but active", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t, "ended");

    expect(
      await refusalOf(
        as(t, "user_member").mutation(api.evidence.generateUploadUrl, { competitionId }),
      ),
    ).toEqual({
      code: "competitionEnded",
    });

    await t.run((ctx) => ctx.db.patch(competitionId, { status: "registration" }));
    expect(
      await refusalOf(
        as(t, "user_member").mutation(api.evidence.generateUploadUrl, { competitionId }),
      ),
    ).toEqual({
      code: "competitionNotActive",
    });
  });

  test("checks Authority before the Competition's status", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t, "ended");

    expect(
      await refusalOf(
        as(t, "user_stranger").mutation(api.evidence.generateUploadUrl, { competitionId }),
      ),
    ).toEqual({
      code: "forbidden",
    });
  });
});

// An object as `ctx.storage.store` keeps it: the blob's type is the object's
// content type.
function storeObject(t: TestBackend, type: string, size = 1024) {
  return t.run((ctx) => ctx.storage.store(new Blob([new Uint8Array(size)], { type })));
}

function objectExists(t: TestBackend, storageId: Id<"_storage">) {
  return t.run(async (ctx) => (await ctx.db.system.get("_storage", storageId)) !== null);
}

function pendingUploadsOf(t: TestBackend, userId: Id<"users">) {
  return t.run(async (ctx) =>
    (
      await ctx.db
        .query("pendingUploads")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect()
    ).map((row) => row.storageId),
  );
}

const MAX_BYTES = 10 * 1024 * 1024;

describe("evidence.registerUpload", () => {
  test.each(["image/jpeg", "image/png", "image/webp"])(
    "registers a %s object for the caller",
    async (type) => {
      const t = testConvex(modules);
      const { memberId } = await seedWorld(t);
      const storageId = await storeObject(t, type);

      await as(t, "user_member").action(api.evidence.registerUpload, { storageId });

      expect(await pendingUploadsOf(t, memberId)).toEqual([storageId]);
      expect(await objectExists(t, storageId)).toBe(true);
    },
  );

  test("accepts an object of exactly 10 MB", async () => {
    const t = testConvex(modules);
    const { memberId } = await seedWorld(t);
    const storageId = await storeObject(t, "image/png", MAX_BYTES);

    await as(t, "user_member").action(api.evidence.registerUpload, { storageId });

    expect(await pendingUploadsOf(t, memberId)).toEqual([storageId]);
  });

  test.each([
    ["a type that is not an accepted image", "image/gif", 1024],
    ["a document", "application/pdf", 1024],
    ["an untyped object", "", 1024],
    ["an image over 10 MB", "image/jpeg", MAX_BYTES + 1],
  ])("refuses %s as invalidUpload and deletes the object", async (_, type, size) => {
    const t = testConvex(modules);
    const { memberId } = await seedWorld(t);
    const storageId = await storeObject(t, type, size);

    expect(
      await refusalOf(as(t, "user_member").action(api.evidence.registerUpload, { storageId })),
    ).toEqual({
      code: "invalidUpload",
    });
    expect(await objectExists(t, storageId)).toBe(false);
    expect(await pendingUploadsOf(t, memberId)).toEqual([]);
  });

  test("refuses an object that no longer exists as invalidUpload", async () => {
    const t = testConvex(modules);
    await seedWorld(t);
    const storageId = await storeObject(t, "image/png");
    await t.run((ctx) => ctx.storage.delete(storageId));

    expect(
      await refusalOf(as(t, "user_member").action(api.evidence.registerUpload, { storageId })),
    ).toEqual({
      code: "invalidUpload",
    });
  });

  test("refuses a signed-out caller and leaves the object alone", async () => {
    const t = testConvex(modules);
    await seedWorld(t);
    const storageId = await storeObject(t, "image/png");

    expect(await refusalOf(t.action(api.evidence.registerUpload, { storageId }))).toEqual({
      code: "unauthenticated",
    });
    expect(await objectExists(t, storageId)).toBe(true);
  });
});

async function registered(t: TestBackend, clerkUserId: string, type = "image/jpeg") {
  const storageId = await storeObject(t, type);
  await as(t, clerkUserId).action(api.evidence.registerUpload, { storageId });
  return storageId;
}

describe("consumeUploads", () => {
  test("hands back the caller's registered uploads in order and clears their registrations", async () => {
    const t = testConvex(modules);
    const { memberId } = await seedWorld(t);
    const first = await registered(t, "user_member");
    const second = await registered(t, "user_member", "image/png");

    const consumed = await t.run((ctx) => consumeUploads(ctx, memberId, [second, first]));

    expect(consumed).toEqual([second, first]);
    expect(await pendingUploadsOf(t, memberId)).toEqual([]);
    expect(await objectExists(t, first)).toBe(true);
  });

  test("refuses someone else's upload, and an unregistered one, as invalidUpload", async () => {
    const t = testConvex(modules);
    const { memberId, strangerId } = await seedWorld(t);
    const theirs = await registered(t, "user_stranger");
    const unregistered = await storeObject(t, "image/png");

    for (const storageId of [theirs, unregistered]) {
      expect(await refusalOf(t.run((ctx) => consumeUploads(ctx, memberId, [storageId])))).toEqual({
        code: "invalidUpload",
      });
    }
    expect(await pendingUploadsOf(t, strangerId)).toEqual([theirs]);
  });

  test("refuses the same upload twice in one call", async () => {
    const t = testConvex(modules);
    const { memberId } = await seedWorld(t);
    const storageId = await registered(t, "user_member");

    expect(
      await refusalOf(t.run((ctx) => consumeUploads(ctx, memberId, [storageId, storageId]))),
    ).toEqual({
      code: "invalidUpload",
    });
  });
});

const HOUR = 60 * 60 * 1000;

describe("the pendingUploads sweep", () => {
  test("deletes registrations older than 24 hours with their objects, and keeps fresh ones", async () => {
    const t = testConvex(modules);
    vi.setSystemTime(1_700_100_000_000);
    const { memberId } = await seedWorld(t);
    const stale = await registered(t, "user_member");
    vi.advanceTimersByTime(2 * HOUR);
    const edge = await registered(t, "user_member");
    vi.advanceTimersByTime(21 * HOUR);
    const fresh = await registered(t, "user_member");

    // `stale` is now 25 hours old, `edge` 23 and `fresh` 2.
    vi.advanceTimersByTime(2 * HOUR);
    await t.mutation(internal.evidence.sweepPendingUploads, {});

    expect(await pendingUploadsOf(t, memberId)).toEqual([edge, fresh]);
    expect(await objectExists(t, stale)).toBe(false);
    expect(await objectExists(t, edge)).toBe(true);
    expect(await objectExists(t, fresh)).toBe(true);
  });

  test("works through a backlog larger than one batch", async () => {
    const t = testConvex(modules);
    vi.setSystemTime(1_700_100_000_000);
    const { memberId } = await seedWorld(t);
    const stale = [];
    for (let i = 0; i < 130; i++) stale.push(await registered(t, "user_member"));

    vi.advanceTimersByTime(25 * HOUR);
    await t.mutation(internal.evidence.sweepPendingUploads, {});
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(await pendingUploadsOf(t, memberId)).toEqual([]);
    expect(await objectExists(t, stale[129]!)).toBe(false);
  });
});

test("the hourly sweep's wide event says a cron ran it", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  const { name, args } = crons.crons["sweep pending uploads"]!;
  const [cronArgs] = args as [Record<string, string>];

  await testConvex(modules).mutation(makeFunctionReference<"mutation">(name), cronArgs);

  const events = log.mock.calls.map(([line]) => JSON.parse(line as string));
  log.mockRestore();
  expect(events).toEqual([
    expect.objectContaining({
      function: "evidence:sweepPendingUploads",
      function_type: "mutation",
      trigger: "cron",
      outcome: "success",
    }),
  ]);
  expect(events[0]).not.toHaveProperty("scheduled_job_id");
});

// One item of Evidence on a Participation of the member's pending Entry.
async function seedEvidence(t: TestBackend, teamId: Id<"teams">, userId: Id<"users">) {
  const storageId = await storeObject(t, "image/jpeg");
  const evidenceId = await t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    const competitionId = team!.competitionId;
    const entryId = await ctx.db.insert("entries", {
      teamId,
      competitionId,
      tier: "t1",
      occurredAt: 1_700_100_000_000,
      status: "pending",
      createdBy: userId,
      updatedAt: 1000,
    });
    const participationId = await ctx.db.insert("participations", {
      entryId,
      userId,
      teamId,
      competitionId,
      fulfilledAt: 1000,
      createdBy: userId,
      updatedAt: 1000,
    });
    return ctx.db.insert("evidence", {
      owner: { kind: "participation", participationId },
      competitionId,
      kind: "image",
      storageId,
      createdBy: userId,
      updatedAt: 1000,
    });
  });
  return { evidenceId, storageId };
}

describe("evidence.url", () => {
  async function seedRoles(t: TestBackend) {
    const world = await seedWorld(t);
    const { evidenceId, storageId } = await seedEvidence(t, world.teamId, world.memberId);
    await seedCompetitionRole(
      t,
      await seedUser(t, "user_reviewer"),
      world.competitionId,
      "reviewer",
    );
    await seedCompetitionRole(
      t,
      await seedUser(t, "user_manager"),
      world.competitionId,
      "competition_manager",
    );
    await seedSystemRole(t, await seedUser(t, "user_admin"), "admin");
    const rivalId = await seedUser(t, "user_rival");
    await seedTeamMember(
      t,
      rivalId,
      await seedTeam(t, world.competitionId, world.ownerId, "Early Birds"),
    );
    const expected = await t.run((ctx) => ctx.storage.getUrl(storageId));
    return { ...world, evidenceId, expected };
  }

  test.each(["user_member", "user_reviewer", "user_manager", "user_admin"])(
    "returns the storage URL to %s",
    async (caller) => {
      const t = testConvex(modules);
      const { evidenceId, expected } = await seedRoles(t);

      expect(expected).toMatch(/^https:\/\//);
      expect(await as(t, caller).query(api.evidence.url, { evidenceId })).toBe(expected);
    },
  );

  test.each(["user_rival", "user_stranger"])("refuses %s as forbidden", async (caller) => {
    const t = testConvex(modules);
    const { evidenceId } = await seedRoles(t);

    expect(await refusalOf(as(t, caller).query(api.evidence.url, { evidenceId }))).toEqual({
      code: "forbidden",
    });
  });

  test("refuses a missing row as notFound, and a signed-out caller first", async () => {
    const t = testConvex(modules);
    const { evidenceId } = await seedRoles(t);
    await t.run((ctx) => ctx.db.delete("evidence", evidenceId));

    expect(await refusalOf(as(t, "user_member").query(api.evidence.url, { evidenceId }))).toEqual({
      code: "notFound",
    });
    expect(await refusalOf(t.query(api.evidence.url, { evidenceId }))).toEqual({
      code: "unauthenticated",
    });
  });
});
