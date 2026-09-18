import { convexTest, type TestConvex } from "convex-test";
import { expect, test } from "vitest";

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

// Every `competitions` field except `createdBy`, which needs a User row. The
// `config` shape itself is covered in presets.test.ts.
const competitionFields = {
  name: "Urban Legends 2026",
  description: "The annual run.",
  status: "draft" as const,
  startsAt: 1_700_000_000_000,
  endsAt: 1_700_600_000_000,
  registrationOpensAt: 1_699_000_000_000,
  registrationClosesAt: 1_699_900_000_000,
  config: PRESETS["2026"].config,
  configVersion: 1,
  updatedAt: 1_700_000_000_000,
};

test("a competition round-trips through the schema", async () => {
  const t = convexTest(schema, modules);

  const id = await t.run(async (ctx) => {
    const actorId = await ctx.db.insert("users", {
      clerkUserId: "user_creator",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    });

    return ctx.db.insert("competitions", { ...competitionFields, createdBy: actorId });
  });

  const competition = await t.run((ctx) => ctx.db.get(id));

  expect(competition?.name).toBe("Urban Legends 2026");
  expect(competition?.status).toBe("draft");
  expect(competition?.presetKey).toBeUndefined();
});

test("a status outside the union is rejected", async () => {
  const t = convexTest(schema, modules);

  await expect(
    t.run(async (ctx) => {
      const actorId = await ctx.db.insert("users", {
        clerkUserId: "user_creator",
        clerkUpdatedAt: 1_700_000_000_000,
        updatedAt: 1_700_000_000_000,
      });

      return ctx.db.insert("competitions", {
        ...competitionFields,
        createdBy: actorId,
        // @ts-expect-error -- deliberately outside the v.union of status literals
        status: "not-a-real-status",
      });
    }),
  ).rejects.toThrow(/Validator error/);
});

// Identity tables need a live User to point audit fields at, and a live
// Competition for `competitionRoles.competitionId`.
async function seedActors(t: TestConvex<typeof schema>) {
  return t.run(async (ctx) => {
    const actorId = await ctx.db.insert("users", {
      clerkUserId: "user_actor",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    });
    const competitionId = await ctx.db.insert("competitions", {
      ...competitionFields,
      createdBy: actorId,
    });

    return { actorId, competitionId };
  });
}

test("a fully populated User round-trips through the schema", async () => {
  const t = convexTest(schema, modules);

  const id = await t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_2abc",
      email: "player@example.com",
      firstName: "Ada",
      lastName: "Lovelace",
      imageUrl: "https://img.clerk.com/ada.png",
      timezone: "Europe/Lisbon",
      locale: "en-GB",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_001,
    }),
  );

  const user = await t.run((ctx) => ctx.db.get(id));

  expect(user).toMatchObject({
    clerkUserId: "user_2abc",
    email: "player@example.com",
    firstName: "Ada",
    lastName: "Lovelace",
    imageUrl: "https://img.clerk.com/ada.png",
    timezone: "Europe/Lisbon",
    locale: "en-GB",
    clerkUpdatedAt: 1_700_000_000_000,
    updatedAt: 1_700_000_000_001,
  });
  expect(user?.deletedAt).toBeUndefined();
  expect(user?.deletedBy).toBeUndefined();
});

test("a tombstone User round-trips with only the four tombstone fields", async () => {
  const t = convexTest(schema, modules);

  const id = await t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_never_seen",
      clerkUpdatedAt: 0,
      deletedAt: 1_700_000_000_002,
      updatedAt: 1_700_000_000_002,
    }),
  );

  const user = await t.run((ctx) => ctx.db.get(id));

  expect(user).toMatchObject({
    clerkUserId: "user_never_seen",
    clerkUpdatedAt: 0,
    deletedAt: 1_700_000_000_002,
    updatedAt: 1_700_000_000_002,
  });
  expect(user?.email).toBeUndefined();
  expect(user?.firstName).toBeUndefined();
});

test("a User deleted by an Admin round-trips with deletedBy set", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_deleted_by_admin",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_003,
      deletedAt: 1_700_000_000_003,
      deletedBy: actorId,
    }),
  );

  const user = await t.run((ctx) => ctx.db.get(id));

  expect(user?.deletedBy).toBe(actorId);
});

// The convention exceptions on `users`: no `createdBy` (the webhook or the
// person themselves writes the row), no `status` literal, no stored `name`
// (it is composed in code) and no `createdAt` (`_creationTime` is the
// created-at instant). Each case below is an otherwise-valid document plus
// exactly one extra key, so the rejection can only come from that key.
const validUser = {
  clerkUserId: "user_with_extra_field",
  clerkUpdatedAt: 1_700_000_000_000,
  updatedAt: 1_700_000_000_000,
};

test("a User carrying an extra createdBy field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("users", {
        ...validUser,
        // @ts-expect-error -- users is the documented no-createdBy exception
        createdBy: actorId,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a User carrying an extra status field is rejected", async () => {
  const t = convexTest(schema, modules);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("users", {
        ...validUser,
        // @ts-expect-error -- deletedAt alone is the state; there is no status literal
        status: "active",
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a User carrying an extra name field is rejected", async () => {
  const t = convexTest(schema, modules);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("users", {
        ...validUser,
        // @ts-expect-error -- the display name is composed in code, never stored
        name: "Ada Lovelace",
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a User carrying an extra createdAt field is rejected", async () => {
  const t = convexTest(schema, modules);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("users", {
        ...validUser,
        // @ts-expect-error -- _creationTime is the created-at instant
        createdAt: 1_700_000_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a live system role round-trips with revokedAt and revokedBy absent", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("systemRoles", {
      userId: actorId,
      role: "organizer",
      createdBy: actorId,
      updatedAt: 1_700_000_000_000,
    }),
  );

  const role = await t.run((ctx) => ctx.db.get(id));

  expect(role).toMatchObject({ userId: actorId, role: "organizer", createdBy: actorId });
  expect(role?.revokedAt).toBeUndefined();
  expect(role?.revokedBy).toBeUndefined();
});

test("a system role revoked by the system round-trips with revokedBy absent", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("systemRoles", {
      userId: actorId,
      role: "admin",
      revokedAt: 1_700_000_000_004,
      createdBy: actorId,
      updatedAt: 1_700_000_000_004,
    }),
  );

  const role = await t.run((ctx) => ctx.db.get(id));

  expect(role?.role).toBe("admin");
  expect(role?.revokedAt).toBe(1_700_000_000_004);
  expect(role?.revokedBy).toBeUndefined();
});

test("a revoked competition role round-trips against a live Competition", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("competitionRoles", {
      userId: actorId,
      competitionId,
      role: "reviewer",
      revokedAt: 1_700_000_000_005,
      createdBy: actorId,
      updatedAt: 1_700_000_000_005,
    }),
  );

  const role = await t.run((ctx) => ctx.db.get(id));

  expect(role).toMatchObject({
    userId: actorId,
    competitionId,
    role: "reviewer",
    revokedAt: 1_700_000_000_005,
  });
  expect(role?.revokedBy).toBeUndefined();
});

test("a system role outside the competition role union is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitionRoles", {
        userId: actorId,
        competitionId,
        // @ts-expect-error -- "admin" is a systemRoles literal, not a competitionRoles one
        role: "admin",
        createdBy: actorId,
        updatedAt: 1_700_000_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("users.by_clerk_user_id finds the User by its Clerk id", async () => {
  const t = convexTest(schema, modules);

  const id = await t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_indexed",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    }),
  );

  const found = await t.run((ctx) =>
    ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", "user_indexed"))
      .unique(),
  );

  expect(found?._id).toBe(id);
});

test("systemRoles.by_user and by_role both find the grant", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("systemRoles", {
      userId: actorId,
      role: "organizer",
      createdBy: actorId,
      updatedAt: 1_700_000_000_000,
    }),
  );

  const [byUser, byRole] = await t.run(async (ctx) => [
    await ctx.db
      .query("systemRoles")
      .withIndex("by_user", (q) => q.eq("userId", actorId))
      .unique(),
    await ctx.db
      .query("systemRoles")
      .withIndex("by_role", (q) => q.eq("role", "organizer"))
      .unique(),
  ]);

  expect(byUser?._id).toBe(id);
  expect(byRole?._id).toBe(id);
});

test("all three competitionRoles indexes find the grant", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("competitionRoles", {
      userId: actorId,
      competitionId,
      role: "competition_manager",
      createdBy: actorId,
      updatedAt: 1_700_000_000_000,
    }),
  );

  const [byCompetitionAndUser, byUser, byCompetitionAndRole] = await t.run(async (ctx) => [
    await ctx.db
      .query("competitionRoles")
      .withIndex("by_competition_and_user", (q) =>
        q.eq("competitionId", competitionId).eq("userId", actorId),
      )
      .unique(),
    await ctx.db
      .query("competitionRoles")
      .withIndex("by_user", (q) => q.eq("userId", actorId))
      .unique(),
    await ctx.db
      .query("competitionRoles")
      .withIndex("by_competition_and_role", (q) =>
        q.eq("competitionId", competitionId).eq("role", "competition_manager"),
      )
      .unique(),
  ]);

  expect(byCompetitionAndUser?._id).toBe(id);
  expect(byUser?._id).toBe(id);
  expect(byCompetitionAndRole?._id).toBe(id);
});
