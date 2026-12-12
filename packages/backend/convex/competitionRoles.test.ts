import { BLANK_CONFIGURATION } from "@urban-legends/domain";
import type { TestConvex } from "convex-test";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { pushNotifications } from "./notifications";
import type schema from "./schema";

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

type T = TestConvex<typeof schema>;

// A grant notifies its recipient, and every push send schedules the component's
// coordinator 250 ms out; a queued push would reach Expo over `fetch`. Timers are
// faked and never advanced, so neither runs.
const fetchStub = vi.fn(() => Promise.reject(new Error("no network in tests")));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchStub);
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  expect(fetchStub).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

async function refusalCode(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ConvexError);
    return (error as ConvexError<{ code: string }>).data.code;
  }
  throw new Error("expected a refusal");
}

// Seed helpers stay in this file: a non-test module under convex/ would be
// bundled by Convex.
type UserFields = Partial<Pick<Doc<"users">, "email" | "firstName" | "lastName" | "deletedAt">>;

function seedUser(t: T, clerkUserId: string, extra: UserFields = {}) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000, ...extra }),
  );
}

function seedRole(
  t: T,
  competitionId: Id<"competitions">,
  userId: Id<"users">,
  role: Doc<"competitionRoles">["role"],
  extra: { revokedAt?: number } = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("competitionRoles", {
      userId,
      competitionId,
      role,
      createdBy: userId,
      updatedAt: 1000,
      ...extra,
    }),
  );
}

// A Competition with "user_manager" as its sole manager.
async function seed(t: T, status: Doc<"competitions">["status"] = "active") {
  const managerId = await seedUser(t, "user_manager", {
    firstName: "Mia",
    email: "mia@example.com",
  });
  const competitionId = await t.run((ctx) =>
    ctx.db.insert("competitions", {
      name: "Season",
      description: "",
      status,
      startsAt: 3000,
      endsAt: 4000,
      registrationOpensAt: 1000,
      registrationClosesAt: 2000,
      config: BLANK_CONFIGURATION("Europe/Lisbon"),
      configVersion: 1,
      createdBy: managerId,
      updatedAt: 1000,
    }),
  );
  await seedRole(t, competitionId, managerId, "competition_manager");
  return { managerId, competitionId };
}

function as(t: T, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

function roleRows(t: T) {
  return t.run((ctx) => ctx.db.query("competitionRoles").collect());
}

function rowsFor(t: T, competitionId: Id<"competitions">, userId: Id<"users">) {
  return t.run((ctx) =>
    ctx.db
      .query("competitionRoles")
      .withIndex("by_competition_and_user", (q) =>
        q.eq("competitionId", competitionId).eq("userId", userId),
      )
      .collect(),
  );
}

async function liveFor(t: T, competitionId: Id<"competitions">, userId: Id<"users">) {
  return (await rowsFor(t, competitionId, userId)).filter((row) => row.revokedAt === undefined);
}

function notificationRows(t: T) {
  return t.run((ctx) => ctx.db.query("notifications").collect());
}

async function snapshot(t: T) {
  return { roles: await roleRows(t), notifications: await notificationRows(t) };
}

describe("set", () => {
  test("grants a role to a User holding none", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");

    await as(t, "user_manager").mutation(api.competitionRoles.set, {
      competitionId,
      userId,
      role: "reviewer",
    });

    const rows = await rowsFor(t, competitionId, userId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ role: "reviewer", createdBy: managerId });
    expect(rows[0]).not.toHaveProperty("revokedAt");
  });

  test("promotes a reviewer by revoking the row and inserting a manager one", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");
    const reviewerRowId = await seedRole(t, competitionId, userId, "reviewer");

    await as(t, "user_manager").mutation(api.competitionRoles.set, {
      competitionId,
      userId,
      role: "competition_manager",
    });

    const rows = await rowsFor(t, competitionId, userId);
    expect(rows).toHaveLength(2);
    const reviewerRow = rows.find((row) => row._id === reviewerRowId);
    expect(reviewerRow).toMatchObject({ role: "reviewer", revokedBy: managerId });
    expect(reviewerRow?.revokedAt).toEqual(expect.any(Number));
    const live = await liveFor(t, competitionId, userId);
    expect(live).toHaveLength(1);
    expect(live[0]).toMatchObject({ role: "competition_manager", createdBy: managerId });
  });

  test("demotes a manager, keeping every earlier row", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");
    const oldRowId = await seedRole(t, competitionId, userId, "reviewer", { revokedAt: 500 });
    const managerRowId = await seedRole(t, competitionId, userId, "competition_manager");

    await as(t, "user_manager").mutation(api.competitionRoles.set, {
      competitionId,
      userId,
      role: "reviewer",
    });

    const rows = await rowsFor(t, competitionId, userId);
    expect(rows).toHaveLength(3);
    expect(rows.find((row) => row._id === oldRowId)).toMatchObject({ revokedAt: 500 });
    const managerRow = rows.find((row) => row._id === managerRowId);
    expect(managerRow).toMatchObject({ role: "competition_manager", revokedBy: managerId });
    expect(managerRow?.revokedAt).toEqual(expect.any(Number));
    const live = await liveFor(t, competitionId, userId);
    expect(live).toHaveLength(1);
    expect(live[0]).toMatchObject({ role: "reviewer" });
  });

  test("repeating the role already held writes nothing and notifies no one", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");
    await seedRole(t, competitionId, userId, "reviewer");
    const before = await snapshot(t);

    await as(t, "user_manager").mutation(api.competitionRoles.set, {
      competitionId,
      userId,
      role: "reviewer",
    });

    expect(await snapshot(t)).toEqual(before);
  });

  test("notifies the grantee in the inbox and by push", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, { userId, pushToken: "ExponentPushToken[u]" }),
    );

    await as(t, "user_manager").mutation(api.competitionRoles.set, {
      competitionId,
      userId,
      role: "reviewer",
    });

    const rows = await notificationRows(t);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId,
      competitionId,
      actorId: managerId,
      event: { kind: "roleGranted", grant: { scope: "competition", role: "reviewer" } },
    });
    const pushes = await t.run((ctx) => pushNotifications.getNotificationsForUser(ctx, { userId }));
    expect(pushes).toHaveLength(1);
  });

  test("notifies the new role on a change", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");
    await seedRole(t, competitionId, userId, "reviewer");

    await as(t, "user_manager").mutation(api.competitionRoles.set, {
      competitionId,
      userId,
      role: "competition_manager",
    });

    const rows = await notificationRows(t);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId,
      competitionId,
      actorId: managerId,
      event: {
        kind: "roleGranted",
        grant: { scope: "competition", role: "competition_manager" },
      },
    });
  });

  test("a manager demoting themselves changes their rows and notifies no one", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);

    await as(t, "user_manager").mutation(api.competitionRoles.set, {
      competitionId,
      userId: managerId,
      role: "reviewer",
    });

    const live = await liveFor(t, competitionId, managerId);
    expect(live).toHaveLength(1);
    expect(live[0]).toMatchObject({ role: "reviewer" });
    expect(await rowsFor(t, competitionId, managerId)).toHaveLength(2);
    expect(await notificationRows(t)).toEqual([]);
  });

  test("refuses notFound for a users row that no longer exists, writing nothing", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    const userId = await seedUser(t, "user_gone");
    await t.run((ctx) => ctx.db.delete(userId));
    const before = await snapshot(t);

    expect(
      await refusalCode(
        as(t, "user_manager").mutation(api.competitionRoles.set, {
          competitionId,
          userId,
          role: "reviewer",
        }),
      ),
    ).toBe("notFound");
    expect(await snapshot(t)).toEqual(before);
  });

  test("refuses userDeleted for a deleted User, writing nothing", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    const userId = await seedUser(t, "user_deleted", { deletedAt: 2000 });
    const before = await snapshot(t);

    expect(
      await refusalCode(
        as(t, "user_manager").mutation(api.competitionRoles.set, {
          competitionId,
          userId,
          role: "reviewer",
        }),
      ),
    ).toBe("userDeleted");
    expect(await snapshot(t)).toEqual(before);
  });
});

describe("revoke", () => {
  test("revokes the live role, keeping its row", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");
    const rowId = await seedRole(t, competitionId, userId, "reviewer");

    await as(t, "user_manager").mutation(api.competitionRoles.revoke, { competitionId, userId });

    expect(await liveFor(t, competitionId, userId)).toEqual([]);
    const rows = await rowsFor(t, competitionId, userId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ _id: rowId, role: "reviewer", revokedBy: managerId });
    expect(rows[0]?.revokedAt).toEqual(expect.any(Number));
  });

  test("notifies the revoked User of the role they lost", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");
    await seedRole(t, competitionId, userId, "reviewer");

    await as(t, "user_manager").mutation(api.competitionRoles.revoke, { competitionId, userId });

    const rows = await notificationRows(t);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId,
      competitionId,
      actorId: managerId,
      event: { kind: "roleRevoked", grant: { scope: "competition", role: "reviewer" } },
    });
  });

  test("is a no-op for a User never granted a role", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");
    const before = await snapshot(t);

    await as(t, "user_manager").mutation(api.competitionRoles.revoke, { competitionId, userId });

    expect(await snapshot(t)).toEqual(before);
  });

  test("is a no-op for a User whose role is already revoked", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    const userId = await seedUser(t, "user_u");
    await seedRole(t, competitionId, userId, "reviewer", { revokedAt: 500 });
    const before = await snapshot(t);

    await as(t, "user_manager").mutation(api.competitionRoles.revoke, { competitionId, userId });

    expect(await snapshot(t)).toEqual(before);
  });

  test("the sole manager may revoke themselves, leaving no live manager", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);

    await as(t, "user_manager").mutation(api.competitionRoles.revoke, {
      competitionId,
      userId: managerId,
    });

    const liveManagers = (await roleRows(t)).filter(
      (row) =>
        row.competitionId === competitionId &&
        row.role === "competition_manager" &&
        row.revokedAt === undefined,
    );
    expect(liveManagers).toEqual([]);
    expect(await notificationRows(t)).toEqual([]);
  });
});

describe("list", () => {
  test("returns each live holder with their name, email and role", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);
    const reviewerId = await seedUser(t, "user_r", { email: "rui@example.com" });
    await seedRole(t, competitionId, reviewerId, "reviewer");
    const formerId = await seedUser(t, "user_former", { firstName: "Former" });
    await seedRole(t, competitionId, formerId, "reviewer", { revokedAt: 500 });
    const noEmailId = await seedUser(t, "user_n", { firstName: "Nuno" });
    await seedRole(t, competitionId, noEmailId, "competition_manager");
    await seedUser(t, "user_none", { firstName: "Nobody" });

    const result = await as(t, "user_manager").query(api.competitionRoles.list, { competitionId });

    expect(result).toHaveLength(3);
    expect(result).toEqual(
      expect.arrayContaining([
        {
          userId: managerId,
          displayName: "Mia",
          email: "mia@example.com",
          role: "competition_manager",
        },
        { userId: reviewerId, displayName: "rui", email: "rui@example.com", role: "reviewer" },
        { userId: noEmailId, displayName: "Nuno", role: "competition_manager" },
      ]),
    );
    const noEmail = result.find((entry) => entry.userId === noEmailId);
    expect(Object.keys(noEmail ?? {}).sort()).toEqual(["displayName", "role", "userId"]);
  });
});

describe("searchUsers", () => {
  test("matches a name case-insensitively", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    const aliceId = await seedUser(t, "user_alice", { firstName: "alice" });

    const result = await as(t, "user_manager").query(api.competitionRoles.searchUsers, {
      competitionId,
      query: "ALICE",
    });

    expect(result).toEqual([{ userId: aliceId, displayName: "alice" }]);
  });

  test("matches an email case-insensitively, for a User with no name", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    const bobId = await seedUser(t, "user_bob", { email: "bob@example.org" });

    const result = await as(t, "user_manager").query(api.competitionRoles.searchUsers, {
      competitionId,
      query: "Example.ORG",
    });

    expect(result).toEqual([{ userId: bobId, displayName: "bob", email: "bob@example.org" }]);
  });

  test("leaves out a deleted User even when they match", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    await seedUser(t, "user_gone", { firstName: "Alice", deletedAt: 2000 });

    const result = await as(t, "user_manager").query(api.competitionRoles.searchUsers, {
      competitionId,
      query: "alice",
    });

    expect(result).toEqual([]);
  });

  test("returns at most 20 matches", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    for (let i = 0; i < 25; i++) {
      await seedUser(t, `user_match_${i}`, { firstName: `Match ${i}` });
    }

    const result = await as(t, "user_manager").query(api.competitionRoles.searchUsers, {
      competitionId,
      query: "match",
    });

    expect(result).toHaveLength(20);
  });

  test.each(["", "   "])("returns nothing for the blank query %j", async (query) => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);

    const result = await as(t, "user_manager").query(api.competitionRoles.searchUsers, {
      competitionId,
      query,
    });

    expect(result).toEqual([]);
  });
});

describe("on an ended Competition", () => {
  test("grant, revoke, list and search all still work", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t, "ended");
    const userId = await seedUser(t, "user_u", { firstName: "Ugo" });
    const manager = as(t, "user_manager");

    await manager.mutation(api.competitionRoles.set, { competitionId, userId, role: "reviewer" });
    const granted = await liveFor(t, competitionId, userId);
    expect(granted).toHaveLength(1);
    expect(granted[0]).toMatchObject({ role: "reviewer", createdBy: managerId });

    expect(await manager.query(api.competitionRoles.list, { competitionId })).toHaveLength(2);
    expect(
      await manager.query(api.competitionRoles.searchUsers, { competitionId, query: "ugo" }),
    ).toEqual([{ userId, displayName: "Ugo" }]);

    await manager.mutation(api.competitionRoles.revoke, { competitionId, userId });
    const rows = await rowsFor(t, competitionId, userId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ role: "reviewer", revokedBy: managerId });
  });
});

describe("access", () => {
  test("an Admin with no Competition role may call all four", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seed(t);
    const adminId = await seedUser(t, "user_admin");
    await t.run((ctx) =>
      ctx.db.insert("systemRoles", {
        userId: adminId,
        role: "admin",
        createdBy: adminId,
        updatedAt: 1000,
      }),
    );
    const userId = await seedUser(t, "user_u", { firstName: "Ugo" });
    const admin = as(t, "user_admin");

    await admin.mutation(api.competitionRoles.set, { competitionId, userId, role: "reviewer" });
    expect(await admin.query(api.competitionRoles.list, { competitionId })).toHaveLength(2);
    expect(
      await admin.query(api.competitionRoles.searchUsers, { competitionId, query: "ugo" }),
    ).toHaveLength(1);
    await admin.mutation(api.competitionRoles.revoke, { competitionId, userId });
    expect(await liveFor(t, competitionId, userId)).toEqual([]);
  });

  test("a reviewer is forbidden from all four, and nothing changes", async () => {
    const t = testConvex(modules);
    const { managerId, competitionId } = await seed(t);
    const reviewerId = await seedUser(t, "user_reviewer");
    await seedRole(t, competitionId, reviewerId, "reviewer");
    const userId = await seedUser(t, "user_u");
    const reviewer = as(t, "user_reviewer");
    const before = await snapshot(t);

    expect(await refusalCode(reviewer.query(api.competitionRoles.list, { competitionId }))).toBe(
      "forbidden",
    );
    expect(
      await refusalCode(
        reviewer.query(api.competitionRoles.searchUsers, { competitionId, query: "u" }),
      ),
    ).toBe("forbidden");
    expect(
      await refusalCode(
        reviewer.mutation(api.competitionRoles.set, { competitionId, userId, role: "reviewer" }),
      ),
    ).toBe("forbidden");
    expect(
      await refusalCode(
        reviewer.mutation(api.competitionRoles.revoke, { competitionId, userId: managerId }),
      ),
    ).toBe("forbidden");
    expect(await snapshot(t)).toEqual(before);
  });
});
