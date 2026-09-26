import type { TestConvex } from "convex-test";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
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

function seedUser(
  t: TestConvex<typeof schema>,
  clerkUserId: string,
  extra: { deletedAt?: number } = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000, ...extra }),
  );
}

function seedAdmin(
  t: TestConvex<typeof schema>,
  userId: Id<"users">,
  extra: { revokedAt?: number } = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("systemRoles", {
      userId,
      role: "admin",
      createdBy: userId,
      updatedAt: 1000,
      ...extra,
    }),
  );
}

function systemRoleRows(t: TestConvex<typeof schema>) {
  return t.run((ctx) => ctx.db.query("systemRoles").collect());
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
