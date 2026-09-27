import type { TestConvex } from "convex-test";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { api, internal } from "./_generated/api";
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

// A successful bootstrap notifies the new Admin, and every push send schedules
// the component's coordinator 250 ms out; a queued push would reach Expo over
// `fetch`. Timers are faked and never advanced, so neither runs.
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

type T = TestConvex<typeof schema>;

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
  userId: Id<"users">,
  role: Doc<"systemRoles">["role"],
  extra: { revokedAt?: number } = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("systemRoles", { userId, role, createdBy: userId, updatedAt: 1000, ...extra }),
  );
}

function seedAdmin(t: T, userId: Id<"users">, extra: { revokedAt?: number } = {}) {
  return seedRole(t, userId, "admin", extra);
}

function systemRoleRows(t: T) {
  return t.run((ctx) => ctx.db.query("systemRoles").collect());
}

function as(t: T, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

function rowsFor(t: T, userId: Id<"users">) {
  return t.run((ctx) =>
    ctx.db
      .query("systemRoles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect(),
  );
}

function notificationRows(t: T) {
  return t.run((ctx) => ctx.db.query("notifications").collect());
}

async function snapshot(t: T) {
  return { roles: await systemRoleRows(t), notifications: await notificationRows(t) };
}

// "user_admin" as a live Admin.
async function seedAdminUser(t: T) {
  const adminId = await seedUser(t, "user_admin", { firstName: "Ada", email: "ada@example.com" });
  await seedAdmin(t, adminId);
  return adminId;
}

test("refuses forbidden once a live Admin exists and inserts nothing", async () => {
  const t = testConvex(modules);
  const adminId = await seedUser(t, "user_admin");
  await seedAdmin(t, adminId);
  await seedUser(t, "user_next");
  const before = await systemRoleRows(t);

  expect(
    await refusalCode(
      t.mutation(internal.systemRoles.bootstrapAdmin, { clerkUserId: "user_next" }),
    ),
  ).toBe("forbidden");
  expect(await systemRoleRows(t)).toEqual(before);
});

test("makes a live User the first Admin, created by themselves", async () => {
  const t = testConvex(modules);
  const userId = await seedUser(t, "user_first");

  const id = await t.mutation(internal.systemRoles.bootstrapAdmin, { clerkUserId: "user_first" });

  const rows = await systemRoleRows(t);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ _id: id, userId, role: "admin", createdBy: userId });
  expect(rows[0]).not.toHaveProperty("revokedAt");
});

test("notifies the new Admin of the grant, in the inbox and by push", async () => {
  const t = testConvex(modules);
  const userId = await seedUser(t, "user_first");
  await t.run((ctx) =>
    pushNotifications.recordToken(ctx, { userId, pushToken: "ExponentPushToken[first]" }),
  );

  const id = await t.mutation(internal.systemRoles.bootstrapAdmin, { clerkUserId: "user_first" });

  expect((await systemRoleRows(t)).map((row) => row._id)).toEqual([id]);
  const rows = await t.run((ctx) => ctx.db.query("notifications").collect());
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    userId,
    event: { kind: "roleGranted", grant: { scope: "system", role: "admin" } },
  });
  expect(rows[0]).not.toHaveProperty("actorId");
  expect(rows[0]).not.toHaveProperty("competitionId");
  const pushes = await t.run((ctx) => pushNotifications.getNotificationsForUser(ctx, { userId }));
  expect(pushes).toHaveLength(1);
  expect(pushes[0]).toMatchObject({
    title: "Role granted",
    body: "You're now Admin in Urban Legends.",
  });
});

test("succeeds when the only Admin row is revoked", async () => {
  const t = testConvex(modules);
  const formerId = await seedUser(t, "user_former");
  await seedAdmin(t, formerId, { revokedAt: 2000 });
  const userId = await seedUser(t, "user_next");

  await t.mutation(internal.systemRoles.bootstrapAdmin, { clerkUserId: "user_next" });

  const live = (await systemRoleRows(t)).filter((row) => row.revokedAt === undefined);
  expect(live).toHaveLength(1);
  expect(live[0]).toMatchObject({ userId, role: "admin", createdBy: userId });
});

test("refuses notFound for an unknown clerkUserId and inserts nothing", async () => {
  const t = testConvex(modules);

  expect(
    await refusalCode(
      t.mutation(internal.systemRoles.bootstrapAdmin, { clerkUserId: "user_ghost" }),
    ),
  ).toBe("notFound");
  expect(await systemRoleRows(t)).toEqual([]);
});

test("refuses userDeleted for a deleted User and inserts nothing", async () => {
  const t = testConvex(modules);
  await seedUser(t, "user_dead", { deletedAt: 2000 });

  expect(
    await refusalCode(
      t.mutation(internal.systemRoles.bootstrapAdmin, { clerkUserId: "user_dead" }),
    ),
  ).toBe("userDeleted");
  expect(await systemRoleRows(t)).toEqual([]);
});

describe("grant", () => {
  test.each(["organizer", "admin"] as const)(
    "grants %s to a User holding no role",
    async (role) => {
      const t = testConvex(modules);
      const adminId = await seedAdminUser(t);
      const userId = await seedUser(t, "user_u");

      await as(t, "user_admin").mutation(api.systemRoles.grant, { userId, role });

      const rows = await rowsFor(t, userId);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ userId, role, createdBy: adminId });
      expect(rows[0]).not.toHaveProperty("revokedAt");
    },
  );

  test("repeating a role already held writes nothing and notifies no one", async () => {
    const t = testConvex(modules);
    await seedAdminUser(t);
    const userId = await seedUser(t, "user_u");
    await seedRole(t, userId, "organizer");
    const before = await snapshot(t);

    await as(t, "user_admin").mutation(api.systemRoles.grant, { userId, role: "organizer" });

    expect(await snapshot(t)).toEqual(before);
  });

  test("notifies the grantee in the inbox and by push", async () => {
    const t = testConvex(modules);
    const adminId = await seedAdminUser(t);
    const userId = await seedUser(t, "user_u");
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, { userId, pushToken: "ExponentPushToken[u]" }),
    );

    await as(t, "user_admin").mutation(api.systemRoles.grant, { userId, role: "organizer" });

    const rows = await notificationRows(t);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId,
      actorId: adminId,
      event: { kind: "roleGranted", grant: { scope: "system", role: "organizer" } },
    });
    expect(rows[0]).not.toHaveProperty("competitionId");
    const pushes = await t.run((ctx) => pushNotifications.getNotificationsForUser(ctx, { userId }));
    expect(pushes).toHaveLength(1);
  });

  test("an Admin granting themselves Organizer writes the row and notifies no one", async () => {
    const t = testConvex(modules);
    const adminId = await seedAdminUser(t);

    await as(t, "user_admin").mutation(api.systemRoles.grant, {
      userId: adminId,
      role: "organizer",
    });

    const live = (await rowsFor(t, adminId)).filter((row) => row.revokedAt === undefined);
    expect(live.map((row) => row.role).sort()).toEqual(["admin", "organizer"]);
    expect(await notificationRows(t)).toEqual([]);
  });

  test("grant, revoke, grant leaves one revoked row and one live row", async () => {
    const t = testConvex(modules);
    await seedAdminUser(t);
    const userId = await seedUser(t, "user_u");
    const args = { userId, role: "organizer" } as const;

    await as(t, "user_admin").mutation(api.systemRoles.grant, args);
    await as(t, "user_admin").mutation(api.systemRoles.revoke, args);
    await as(t, "user_admin").mutation(api.systemRoles.grant, args);

    const rows = await rowsFor(t, userId);
    expect(rows).toHaveLength(2);
    expect(rows.filter((row) => row.revokedAt !== undefined)).toHaveLength(1);
    expect(rows.filter((row) => row.revokedAt === undefined)).toHaveLength(1);
  });

  test("refuses notFound for a users row that no longer exists, writing nothing", async () => {
    const t = testConvex(modules);
    await seedAdminUser(t);
    const userId = await seedUser(t, "user_gone");
    await t.run((ctx) => ctx.db.delete(userId));
    const before = await snapshot(t);

    expect(
      await refusalCode(
        as(t, "user_admin").mutation(api.systemRoles.grant, { userId, role: "organizer" }),
      ),
    ).toBe("notFound");
    expect(await snapshot(t)).toEqual(before);
  });

  test("refuses userDeleted for a deleted User, writing nothing", async () => {
    const t = testConvex(modules);
    await seedAdminUser(t);
    const userId = await seedUser(t, "user_dead", { deletedAt: 2000 });
    const before = await snapshot(t);

    expect(
      await refusalCode(
        as(t, "user_admin").mutation(api.systemRoles.grant, { userId, role: "organizer" }),
      ),
    ).toBe("userDeleted");
    expect(await snapshot(t)).toEqual(before);
  });
});

describe("revoke", () => {
  test.each([
    ["organizer", "admin"],
    ["admin", "organizer"],
  ] as const)("revokes %s and leaves the User's %s untouched", async (role, other) => {
    const t = testConvex(modules);
    const adminId = await seedAdminUser(t);
    const userId = await seedUser(t, "user_u");
    const rowId = await seedRole(t, userId, role);
    const otherId = await seedRole(t, userId, other);
    const otherBefore = await t.run((ctx) => ctx.db.get(otherId));

    await as(t, "user_admin").mutation(api.systemRoles.revoke, { userId, role });

    const rows = await rowsFor(t, userId);
    expect(rows).toHaveLength(2);
    const revoked = rows.find((row) => row._id === rowId);
    expect(revoked).toMatchObject({ role, revokedBy: adminId });
    expect(revoked?.revokedAt).toEqual(expect.any(Number));
    expect(revoked?.updatedAt).not.toBe(1000);
    expect(rows.find((row) => row._id === otherId)).toEqual(otherBefore);
  });

  test("notifies the User of the revocation in the inbox and by push", async () => {
    const t = testConvex(modules);
    const adminId = await seedAdminUser(t);
    const userId = await seedUser(t, "user_u");
    await seedRole(t, userId, "organizer");
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, { userId, pushToken: "ExponentPushToken[u]" }),
    );

    await as(t, "user_admin").mutation(api.systemRoles.revoke, { userId, role: "organizer" });

    const rows = await notificationRows(t);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId,
      actorId: adminId,
      event: { kind: "roleRevoked", grant: { scope: "system", role: "organizer" } },
    });
    expect(rows[0]).not.toHaveProperty("competitionId");
    const pushes = await t.run((ctx) => pushNotifications.getNotificationsForUser(ctx, { userId }));
    expect(pushes).toHaveLength(1);
  });

  test("writes nothing when only a revoked row exists", async () => {
    const t = testConvex(modules);
    await seedAdminUser(t);
    const userId = await seedUser(t, "user_u");
    await seedRole(t, userId, "organizer", { revokedAt: 500 });
    const before = await snapshot(t);

    await as(t, "user_admin").mutation(api.systemRoles.revoke, { userId, role: "organizer" });

    expect(await snapshot(t)).toEqual(before);
  });

  test("writes nothing for a User never granted the role", async () => {
    const t = testConvex(modules);
    await seedAdminUser(t);
    const userId = await seedUser(t, "user_u");
    await seedRole(t, userId, "admin");
    const before = await snapshot(t);

    await as(t, "user_admin").mutation(api.systemRoles.revoke, { userId, role: "organizer" });

    expect(await snapshot(t)).toEqual(before);
  });

  test("refuses forbidden on revoking your own Admin role, writing nothing", async () => {
    const t = testConvex(modules);
    const adminId = await seedAdminUser(t);
    const before = await snapshot(t);

    expect(
      await refusalCode(
        as(t, "user_admin").mutation(api.systemRoles.revoke, { userId: adminId, role: "admin" }),
      ),
    ).toBe("forbidden");
    expect(await snapshot(t)).toEqual(before);
  });

  test("an Admin may revoke their own Organizer role", async () => {
    const t = testConvex(modules);
    const adminId = await seedAdminUser(t);
    const rowId = await seedRole(t, adminId, "organizer");

    await as(t, "user_admin").mutation(api.systemRoles.revoke, {
      userId: adminId,
      role: "organizer",
    });

    const row = await t.run((ctx) => ctx.db.get(rowId));
    expect(row).toMatchObject({ revokedBy: adminId, revokedAt: expect.any(Number) });
  });

  test("an Admin may revoke another Admin", async () => {
    const t = testConvex(modules);
    const adminId = await seedAdminUser(t);
    const otherId = await seedUser(t, "user_b");
    const rowId = await seedAdmin(t, otherId);

    await as(t, "user_admin").mutation(api.systemRoles.revoke, { userId: otherId, role: "admin" });

    const row = await t.run((ctx) => ctx.db.get(rowId));
    expect(row).toMatchObject({ revokedBy: adminId, revokedAt: expect.any(Number) });
  });
});

describe("listUsers", () => {
  // Ada (Admin), Bob (Organizer and Admin), Cy (revoked Organizer), Dee (none),
  // Eve (deleted).
  async function seedPeople(t: T) {
    const adaId = await seedAdminUser(t);
    const bobId = await seedUser(t, "user_bob", { firstName: "Bob", email: "bob@example.org" });
    await seedRole(t, bobId, "organizer");
    await seedRole(t, bobId, "admin");
    const cyId = await seedUser(t, "user_cy", { firstName: "Cy", lastName: "Twombly" });
    await seedRole(t, cyId, "organizer", { revokedAt: 500 });
    const deeId = await seedUser(t, "user_dee", { email: "dee@example.org" });
    await seedUser(t, "user_eve", { firstName: "Eve", email: "eve@example.org", deletedAt: 2000 });
    return { adaId, bobId, cyId, deeId };
  }

  test("lists every live User with their live roles, in index order", async () => {
    const t = testConvex(modules);
    const { adaId, bobId, cyId, deeId } = await seedPeople(t);

    const result = await as(t, "user_admin").query(api.systemRoles.listUsers, {});

    expect(result).toEqual([
      { userId: adaId, displayName: "Ada", email: "ada@example.com", systemRoles: ["admin"] },
      {
        userId: bobId,
        displayName: "Bob",
        email: "bob@example.org",
        systemRoles: ["organizer", "admin"],
      },
      { userId: cyId, displayName: "Cy Twombly", systemRoles: [] },
      { userId: deeId, displayName: "dee", email: "dee@example.org", systemRoles: [] },
    ]);
  });

  test("filters by name or email case-insensitively, leaving out deleted Users", async () => {
    const t = testConvex(modules);
    const { bobId, deeId } = await seedPeople(t);

    const result = await as(t, "user_admin").query(api.systemRoles.listUsers, {
      query: "  EXAMPLE.org ",
    });

    expect(result.map((entry) => entry.userId)).toEqual([bobId, deeId]);
  });

  test("matches a name", async () => {
    const t = testConvex(modules);
    const { cyId } = await seedPeople(t);

    const result = await as(t, "user_admin").query(api.systemRoles.listUsers, {
      query: "twom",
    });

    expect(result.map((entry) => entry.userId)).toEqual([cyId]);
  });

  test("a blank query lists everyone", async () => {
    const t = testConvex(modules);
    await seedPeople(t);

    const all = await as(t, "user_admin").query(api.systemRoles.listUsers, {});

    expect(await as(t, "user_admin").query(api.systemRoles.listUsers, { query: "  " })).toEqual(
      all,
    );
    expect(await as(t, "user_admin").query(api.systemRoles.listUsers, { query: "" })).toEqual(all);
  });
});

describe("access", () => {
  // "user_x" is the caller: a live Organizer, or a plain User.
  async function seedCaller(t: T, organizer: boolean) {
    const callerId = await seedUser(t, "user_x");
    if (organizer) await seedRole(t, callerId, "organizer");
    const userId = await seedUser(t, "user_u");
    await seedRole(t, userId, "organizer");
    return userId;
  }

  describe.each([
    ["an Organizer", true],
    ["a plain User", false],
  ])("for %s", (_, organizer) => {
    test("listUsers refuses forbidden", async () => {
      const t = testConvex(modules);
      await seedCaller(t, organizer);

      expect(await refusalCode(as(t, "user_x").query(api.systemRoles.listUsers, {}))).toBe(
        "forbidden",
      );
    });

    test("grant refuses forbidden, writing nothing", async () => {
      const t = testConvex(modules);
      const userId = await seedCaller(t, organizer);
      const before = await snapshot(t);

      expect(
        await refusalCode(
          as(t, "user_x").mutation(api.systemRoles.grant, { userId, role: "admin" }),
        ),
      ).toBe("forbidden");
      expect(await snapshot(t)).toEqual(before);
    });

    test("revoke refuses forbidden, writing nothing", async () => {
      const t = testConvex(modules);
      const userId = await seedCaller(t, organizer);
      const before = await snapshot(t);

      expect(
        await refusalCode(
          as(t, "user_x").mutation(api.systemRoles.revoke, { userId, role: "organizer" }),
        ),
      ).toBe("forbidden");
      expect(await snapshot(t)).toEqual(before);
    });
  });
});
