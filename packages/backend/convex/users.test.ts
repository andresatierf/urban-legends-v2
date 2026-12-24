import type { TestConvex } from "convex-test";
import { ConvexError } from "convex/values";
import { describe, expect, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { api, internal } from "./_generated/api";
import { PRESETS } from "./presets";
import type schema from "./schema";
import { getSession, requireUser } from "./users";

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

async function rowsFor(t: TestConvex<typeof schema>, clerkUserId: string) {
  return t.run((ctx) =>
    ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
      .collect(),
  );
}

async function refusalCode(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ConvexError);
    return (error as ConvexError<{ code: string }>).data.code;
  }
  throw new Error("expected a refusal");
}

// A tombstone as the phased scrub leaves it: Clerk fields blanked.
const tombstone = {
  clerkUserId: "user_dead",
  clerkUpdatedAt: 0,
  deletedAt: 1_700_000_500_000,
  updatedAt: 1_700_000_500_000,
};

describe("upsert ordering", () => {
  test("a webhook after a lazy ensureCurrent updates the same row", async () => {
    const t = testConvex(modules);

    await t
      .withIdentity({ subject: "user_a", email: "old@x.com", givenName: "Old" })
      .mutation(api.users.ensureCurrent, {});
    await t.mutation(internal.users.upsertFromClerk, {
      clerkUserId: "user_a",
      email: "new@x.com",
      firstName: "New",
      clerkUpdatedAt: 1_700_000_000_000,
    });

    const rows = await rowsFor(t, "user_a");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      email: "new@x.com",
      firstName: "New",
      clerkUpdatedAt: 1_700_000_000_000,
    });
  });

  test("a lazy ensureCurrent after a webhook does not overwrite it", async () => {
    const t = testConvex(modules);

    await t.mutation(internal.users.upsertFromClerk, {
      clerkUserId: "user_a",
      email: "new@x.com",
      clerkUpdatedAt: 1_700_000_000_000,
    });
    const result = await t
      .withIdentity({ subject: "user_a", email: "old@x.com" })
      .mutation(api.users.ensureCurrent, {});

    expect(result).toBe("signedIn");
    const rows = await rowsFor(t, "user_a");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ email: "new@x.com", clerkUpdatedAt: 1_700_000_000_000 });
  });

  test("ensureCurrent maps the identity onto a new row", async () => {
    const t = testConvex(modules);

    const result = await t
      .withIdentity({
        subject: "user_a",
        email: "a@x.com",
        givenName: "Ana",
        familyName: "Silva",
        pictureUrl: "https://img.example/a.png",
      })
      .mutation(api.users.ensureCurrent, {});

    expect(result).toBe("signedIn");
    const rows = await rowsFor(t, "user_a");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      email: "a@x.com",
      firstName: "Ana",
      lastName: "Silva",
      imageUrl: "https://img.example/a.png",
      clerkUpdatedAt: 0,
    });
  });

  test("a stale update is skipped and an equal one is applied", async () => {
    const t = testConvex(modules);
    const upsert = (firstName: string, clerkUpdatedAt: number) =>
      t.mutation(internal.users.upsertFromClerk, {
        clerkUserId: "user_a",
        firstName,
        clerkUpdatedAt,
      });

    await upsert("Newer", 2000);
    await upsert("Older", 1000);
    expect((await rowsFor(t, "user_a"))[0]).toMatchObject({
      firstName: "Newer",
      clerkUpdatedAt: 2000,
    });

    await upsert("Same", 2000);
    expect((await rowsFor(t, "user_a"))[0]).toMatchObject({
      firstName: "Same",
      clerkUpdatedAt: 2000,
    });
  });

  test("timezone and locale survive both upsert paths", async () => {
    const t = testConvex(modules);
    await t.run((ctx) =>
      ctx.db.insert("users", {
        clerkUserId: "user_a",
        timezone: "Europe/Lisbon",
        locale: "pt",
        clerkUpdatedAt: 1000,
        updatedAt: 1000,
      }),
    );

    await t.mutation(internal.users.upsertFromClerk, {
      clerkUserId: "user_a",
      email: "a@x.com",
      clerkUpdatedAt: 2000,
    });
    expect((await rowsFor(t, "user_a"))[0]).toMatchObject({
      email: "a@x.com",
      timezone: "Europe/Lisbon",
      locale: "pt",
    });

    await t.withIdentity({ subject: "user_a" }).mutation(api.users.ensureCurrent, {});
    expect((await rowsFor(t, "user_a"))[0]).toMatchObject({
      timezone: "Europe/Lisbon",
      locale: "pt",
    });
  });
});

describe("tombstones", () => {
  test.each([
    ["a scrubbed tombstone", tombstone],
    // Not yet scrubbed, so it still carries Clerk's timestamp: newer than the
    // lazy path's 0, which must still see "deleted" rather than a skipped write.
    [
      "a deleted row that still has profile fields",
      {
        ...tombstone,
        email: "dead@x.com",
        firstName: "Dead",
        lastName: "User",
        clerkUpdatedAt: 1_700_000_400_000,
      },
    ],
  ])("%s is untouched by both upsert paths", async (_, seeded) => {
    const t = testConvex(modules);
    await t.run((ctx) => ctx.db.insert("users", seeded));
    const [before] = await rowsFor(t, "user_dead");

    await t.mutation(internal.users.upsertFromClerk, {
      clerkUserId: "user_dead",
      email: "back@x.com",
      firstName: "Back",
      clerkUpdatedAt: 1_700_000_900_000,
    });
    expect(await rowsFor(t, "user_dead")).toEqual([before]);

    const result = await t
      .withIdentity({ subject: "user_dead", email: "back@x.com" })
      .mutation(api.users.ensureCurrent, {});
    expect(result).toBe("deleted");
    expect(await rowsFor(t, "user_dead")).toEqual([before]);
  });

  test("no upsert path sets deletedAt on a live row", async () => {
    const t = testConvex(modules);

    await t.withIdentity({ subject: "user_a" }).mutation(api.users.ensureCurrent, {});
    expect((await rowsFor(t, "user_a"))[0]?.deletedAt).toBeUndefined();

    await t.mutation(internal.users.upsertFromClerk, {
      clerkUserId: "user_a",
      clerkUpdatedAt: 1000,
    });
    expect((await rowsFor(t, "user_a"))[0]?.deletedAt).toBeUndefined();
  });

  test("no upsert path clears deletedAt on a deleted row", async () => {
    const t = testConvex(modules);
    await t.run((ctx) => ctx.db.insert("users", tombstone));

    await t.mutation(internal.users.upsertFromClerk, {
      clerkUserId: "user_dead",
      clerkUpdatedAt: 1_700_000_900_000,
    });
    await t.withIdentity({ subject: "user_dead" }).mutation(api.users.ensureCurrent, {});

    expect((await rowsFor(t, "user_dead"))[0]?.deletedAt).toBe(tombstone.deletedAt);
  });
});

test("ensureCurrent without an identity is refused and writes nothing", async () => {
  const t = testConvex(modules);

  expect(await refusalCode(t.mutation(api.users.ensureCurrent, {}))).toBe("unauthenticated");
  expect(await t.run((ctx) => ctx.db.query("users").collect())).toEqual([]);
});

// The four session setups every reader distinguishes.
async function seedLive(t: TestConvex<typeof schema>) {
  return t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_live",
      email: "live@x.com",
      firstName: "Live",
      lastName: "User",
      imageUrl: "https://img.example/live.png",
      timezone: "Europe/Lisbon",
      locale: "pt",
      clerkUpdatedAt: 1000,
      updatedAt: 1000,
    }),
  );
}

describe("requireUser", () => {
  test("refuses without an identity", async () => {
    const t = testConvex(modules);

    expect(await refusalCode(t.run((ctx) => requireUser(ctx)))).toBe("unauthenticated");
  });

  test("refuses an identity with no row and does not insert one", async () => {
    const t = testConvex(modules);

    expect(
      await refusalCode(t.withIdentity({ subject: "user_new" }).run((ctx) => requireUser(ctx))),
    ).toBe("notProvisioned");
    expect(await t.run((ctx) => ctx.db.query("users").collect())).toEqual([]);
  });

  test("refuses a deleted row", async () => {
    const t = testConvex(modules);
    await t.run((ctx) => ctx.db.insert("users", tombstone));

    expect(
      await refusalCode(t.withIdentity({ subject: "user_dead" }).run((ctx) => requireUser(ctx))),
    ).toBe("userDeleted");
  });

  test("resolves a live row to its document", async () => {
    const t = testConvex(modules);
    const id = await seedLive(t);

    const user = await t.withIdentity({ subject: "user_live" }).run((ctx) => requireUser(ctx));

    expect(user._id).toBe(id);
    expect(user.email).toBe("live@x.com");
  });
});

describe("getSession", () => {
  test("names each of the four sessions without throwing", async () => {
    const t = testConvex(modules);
    const id = await seedLive(t);
    await t.run((ctx) => ctx.db.insert("users", tombstone));

    expect(await t.run((ctx) => getSession(ctx))).toEqual({ kind: "signedOut" });
    expect(await t.withIdentity({ subject: "user_new" }).run((ctx) => getSession(ctx))).toEqual({
      kind: "provisioning",
    });
    expect(
      await t.withIdentity({ subject: "user_dead" }).run((ctx) => getSession(ctx)),
    ).toMatchObject({ kind: "deleted", user: { clerkUserId: "user_dead" } });
    expect(
      await t.withIdentity({ subject: "user_live" }).run((ctx) => getSession(ctx)),
    ).toMatchObject({ kind: "signedIn", user: { _id: id } });
  });
});

describe("viewer", () => {
  test("is signedOut with no identity", async () => {
    const t = testConvex(modules);

    expect(await t.query(api.users.viewer, {})).toEqual({ session: "signedOut", user: null });
  });

  test("is provisioning for an identity with no row", async () => {
    const t = testConvex(modules);

    expect(await t.withIdentity({ subject: "user_new" }).query(api.users.viewer, {})).toEqual({
      session: "provisioning",
      user: null,
    });
  });

  test.each([
    ["a scrubbed tombstone", tombstone],
    [
      "a deleted row that still has profile fields",
      {
        ...tombstone,
        email: "dead@x.com",
        firstName: "Dead",
        lastName: "User",
        imageUrl: "https://img.example/dead.png",
        timezone: "Europe/Lisbon",
        locale: "pt",
      },
    ],
  ])("is deleted with only the deleted marker for %s", async (_, seeded) => {
    const t = testConvex(modules);
    await t.run((ctx) => ctx.db.insert("users", seeded));

    // `toEqual` rejects any extra key, so no profile field leaks past deletion.
    expect(await t.withIdentity({ subject: "user_dead" }).query(api.users.viewer, {})).toEqual({
      session: "deleted",
      user: { deleted: true },
    });
  });

  test("projects a live row without the bookkeeping fields", async () => {
    const t = testConvex(modules);
    const id = await seedLive(t);

    // `toEqual` rejects any extra key, so this also proves `clerkUserId`,
    // `clerkUpdatedAt`, `updatedAt`, `deletedAt` and `deletedBy` are left out.
    const expected = {
      session: "signedIn",
      user: {
        _id: id,
        email: "live@x.com",
        firstName: "Live",
        lastName: "User",
        imageUrl: "https://img.example/live.png",
        timezone: "Europe/Lisbon",
        locale: "pt",
        displayName: "Live User",
      },
      systemRoles: [],
      grants: { systemRoles: [] },
    };
    const asLive = t.withIdentity({ subject: "user_live" });
    expect(await asLive.query(api.users.viewer, {})).toEqual(expected);

    const competitionId = await t.run((ctx) =>
      ctx.db.insert("competitions", {
        name: "Urban Legends 2026",
        description: "The annual run.",
        status: "draft",
        startsAt: 1_700_000_000_000,
        endsAt: 1_700_600_000_000,
        registrationOpensAt: 1_699_000_000_000,
        registrationClosesAt: 1_699_900_000_000,
        config: PRESETS["2026"].config,
        configVersion: 1,
        createdBy: id,
        updatedAt: 1_700_000_000_000,
      }),
    );
    expect(await asLive.query(api.users.viewer, { competitionId })).toEqual({
      ...expected,
      membership: "spectator",
    });
  });
});

test("ensureCurrent names the caller on its wide event, by Clerk id only", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});

  await testConvex(modules)
    .withIdentity({ subject: "user_a", email: "a@x.com", givenName: "Ana" })
    .mutation(api.users.ensureCurrent, {});

  const [[line]] = log.mock.calls as [[string]];
  log.mockRestore();
  expect(JSON.parse(line)).toMatchObject({ function: "users:ensureCurrent", user_id: "user_a" });
  expect(line).not.toMatch(/Ana|x\.com/);
});

describe("updateProfile", () => {
  async function liveRow(t: TestConvex<typeof schema>) {
    return (await rowsFor(t, "user_live"))[0];
  }

  test("stores the timezone and locale and bumps updatedAt", async () => {
    const t = testConvex(modules);
    await seedLive(t);

    await t
      .withIdentity({ subject: "user_live" })
      .mutation(api.users.updateProfile, { timezone: "America/New_York", locale: "en" });

    const row = await liveRow(t);
    expect(row).toMatchObject({ timezone: "America/New_York", locale: "en" });
    expect(row?.updatedAt).toBeGreaterThan(1000);
  });

  test.each(["US/Eastern", "Asia/Calcutta", "Mars/Olympus", "+01:00", ""])(
    "refuses the timezone %j and writes nothing",
    async (timezone) => {
      const t = testConvex(modules);
      await seedLive(t);
      const before = await liveRow(t);

      expect(
        await refusalCode(
          t.withIdentity({ subject: "user_live" }).mutation(api.users.updateProfile, { timezone }),
        ),
      ).toBe("invalidTimezone");
      expect(await liveRow(t)).toEqual(before);
      expect(before).toMatchObject({ timezone: "Europe/Lisbon", locale: "pt" });
    },
  );

  test("clears the timezone for null and bumps updatedAt", async () => {
    const t = testConvex(modules);
    await seedLive(t);

    await t
      .withIdentity({ subject: "user_live" })
      .mutation(api.users.updateProfile, { timezone: null });

    const row = await liveRow(t);
    expect(row?.timezone).toBeUndefined();
    expect(row?.locale).toBe("pt");
    expect(row?.updatedAt).toBeGreaterThan(1000);
  });

  test("leaves the timezone alone when the arg is absent", async () => {
    const t = testConvex(modules);
    await seedLive(t);

    await t
      .withIdentity({ subject: "user_live" })
      .mutation(api.users.updateProfile, { locale: "en" });

    expect(await liveRow(t)).toMatchObject({ timezone: "Europe/Lisbon", locale: "en" });
  });

  test.each(["fr", "pt-BR", "EN"])("rejects the locale %j", async (locale) => {
    const t = testConvex(modules);
    await seedLive(t);

    await expect(
      t
        .withIdentity({ subject: "user_live" })
        .mutation(api.users.updateProfile, { locale: locale as never }),
    ).rejects.toThrow("Validator error");
    expect((await liveRow(t))?.locale).toBe("pt");
  });

  test("refuses without an identity", async () => {
    const t = testConvex(modules);

    expect(await refusalCode(t.mutation(api.users.updateProfile, { locale: "en" }))).toBe(
      "unauthenticated",
    );
  });

  test("refuses an identity with no row and does not insert one", async () => {
    const t = testConvex(modules);

    expect(
      await refusalCode(
        t.withIdentity({ subject: "user_new" }).mutation(api.users.updateProfile, { locale: "en" }),
      ),
    ).toBe("notProvisioned");
    expect(await t.run((ctx) => ctx.db.query("users").collect())).toEqual([]);
  });

  test("refuses a deleted row and leaves it untouched", async () => {
    const t = testConvex(modules);
    await t.run((ctx) => ctx.db.insert("users", tombstone));
    const before = await rowsFor(t, "user_dead");

    expect(
      await refusalCode(
        t
          .withIdentity({ subject: "user_dead" })
          .mutation(api.users.updateProfile, { timezone: "Asia/Tokyo", locale: "en" }),
      ),
    ).toBe("userDeleted");
    expect(await rowsFor(t, "user_dead")).toEqual(before);
  });

  test("refuses clearing the timezone of a deleted row", async () => {
    const t = testConvex(modules);
    await t.run((ctx) => ctx.db.insert("users", { ...tombstone, timezone: "Europe/Lisbon" }));
    const before = await rowsFor(t, "user_dead");

    expect(
      await refusalCode(
        t
          .withIdentity({ subject: "user_dead" })
          .mutation(api.users.updateProfile, { timezone: null }),
      ),
    ).toBe("userDeleted");
    expect(await rowsFor(t, "user_dead")).toEqual(before);
  });

  test("writes only the fields it is given", async () => {
    const t = testConvex(modules);
    await seedLive(t);
    const asLive = t.withIdentity({ subject: "user_live" });

    await asLive.mutation(api.users.updateProfile, { locale: "en" });
    expect(await liveRow(t)).toMatchObject({ timezone: "Europe/Lisbon", locale: "en" });

    await asLive.mutation(api.users.updateProfile, { locale: "pt" });
    await asLive.mutation(api.users.updateProfile, { timezone: "Asia/Tokyo" });
    expect(await liveRow(t)).toMatchObject({ timezone: "Asia/Tokyo", locale: "pt" });
  });

  test("writes nothing when given no fields", async () => {
    const t = testConvex(modules);
    await seedLive(t);
    const before = await liveRow(t);

    await t.withIdentity({ subject: "user_live" }).mutation(api.users.updateProfile, {});

    expect(await liveRow(t)).toEqual(before);
  });

  test("survives a newer Clerk upsert and ensureCurrent", async () => {
    const t = testConvex(modules);
    await seedLive(t);
    const asLive = t.withIdentity({ subject: "user_live" });

    await asLive.mutation(api.users.updateProfile, { timezone: "Asia/Tokyo", locale: "en" });
    await t.mutation(internal.users.upsertFromClerk, {
      clerkUserId: "user_live",
      email: "moved@x.com",
      clerkUpdatedAt: 2000,
    });
    await asLive.mutation(api.users.ensureCurrent, {});

    expect(await liveRow(t)).toMatchObject({
      email: "moved@x.com",
      timezone: "Asia/Tokyo",
      locale: "en",
    });
  });
});
