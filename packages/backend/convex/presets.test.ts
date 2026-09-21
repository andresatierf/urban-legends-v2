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

const presetKeys = ["2025", "2026"] as const;

// Every instance field a `competitions` row needs; each test supplies `config`,
// `presetKey` and `createdBy` itself, so the rejection cases differ from a valid
// row by exactly the one thing under test.
const instanceFields = {
  name: "Urban Legends 2026",
  description: "The annual run.",
  status: "draft" as const,
  startsAt: 1_700_000_000_000,
  endsAt: 1_700_600_000_000,
  registrationOpensAt: 1_699_000_000_000,
  registrationClosesAt: 1_699_900_000_000,
  configVersion: 1,
  updatedAt: 1_700_000_000_000,
};

async function seedActor(t: TestConvex<typeof schema>) {
  return t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_actor",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    }),
  );
}

for (const presetKey of presetKeys) {
  test(`the ${presetKey} preset round-trips as a Competition and its version 1 snapshot`, async () => {
    const t = convexTest(schema, modules);
    const actorId = await seedActor(t);
    const { config } = PRESETS[presetKey];

    const { competitionId, versionId } = await t.run(async (ctx) => {
      const competitionId = await ctx.db.insert("competitions", {
        ...instanceFields,
        presetKey,
        config,
        createdBy: actorId,
      });
      const versionId = await ctx.db.insert("competitionConfigVersions", {
        competitionId,
        version: 1,
        config,
        createdBy: actorId,
      });

      return { competitionId, versionId };
    });

    const [competition, version] = await t.run(async (ctx) => [
      await ctx.db.get(competitionId),
      await ctx.db.get(versionId),
    ]);

    expect(competition?.presetKey).toBe(presetKey);
    expect(competition?.configVersion).toBe(1);
    expect(competition?.config).toEqual(config);
    // The stated invariant: the snapshot deep-equals the live copy.
    expect(version?.config).toEqual(competition?.config);
    expect(version?.version).toBe(1);
  });
}

test("competitionConfigVersions.by_competition_and_version finds the snapshot", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);
  const { config } = PRESETS["2026"];

  const { competitionId, versionId } = await t.run(async (ctx) => {
    const competitionId = await ctx.db.insert("competitions", {
      ...instanceFields,
      config,
      createdBy: actorId,
    });
    const versionId = await ctx.db.insert("competitionConfigVersions", {
      competitionId,
      version: 1,
      config,
      createdBy: actorId,
    });

    return { competitionId, versionId };
  });

  const found = await t.run((ctx) =>
    ctx.db
      .query("competitionConfigVersions")
      .withIndex("by_competition_and_version", (q) =>
        q.eq("competitionId", competitionId).eq("version", 1),
      )
      .unique(),
  );

  expect(found?._id).toBe(versionId);
});

test("both competitions indexes find the Competition by status and by name", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);
  const { config } = PRESETS["2026"];

  const competitionId = await t.run((ctx) =>
    ctx.db.insert("competitions", {
      ...instanceFields,
      config,
      createdBy: actorId,
    }),
  );

  const [byStatus, byName] = await t.run(async (ctx) => [
    await ctx.db
      .query("competitions")
      .withIndex("by_status", (q) => q.eq("status", instanceFields.status))
      .unique(),
    await ctx.db
      .query("competitions")
      .withIndex("by_name", (q) => q.eq("name", instanceFields.name))
      .unique(),
  ]);

  expect(byStatus?._id).toBe(competitionId);
  expect(byName?._id).toBe(competitionId);
});

// The shape checks the validator owns. Each case is the 2026 config with exactly
// one field replaced, so the rejection can only come from that field.
const baseConfig = PRESETS["2026"].config;

test("a groupRule without its kind discriminant is rejected", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitions", {
        ...instanceFields,
        config: {
          ...baseConfig,
          scoring: {
            ...baseConfig.scoring,
            // @ts-expect-error -- groupRule is a discriminated union; `kind` is required
            groupRule: { min: 0.5 },
          },
        },
        createdBy: actorId,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a review.entries mode outside the union is rejected", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitions", {
        ...instanceFields,
        config: {
          ...baseConfig,
          review: {
            ...baseConfig.review,
            // @ts-expect-error -- only "manual" and "auto" are review modes
            entries: "sometimes",
          },
        },
        createdBy: actorId,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a caps[].window outside the union is rejected", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitions", {
        ...instanceFields,
        config: {
          ...baseConfig,
          caps: [
            {
              ...baseConfig.caps[0]!,
              // @ts-expect-error -- the window is "day" or "week", fixed
              window: "month",
            },
          ],
        },
        createdBy: actorId,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

// The v1 fields this table deliberately dropped: `winnerId` and `completedAt` are
// derived or replaced by `status: ended`; `teamMaxSize` and `scoringConfig` are
// folded into `config` (docs/storage-schema.md). One extra key per case.
const validCompetition = {
  ...instanceFields,
  config: baseConfig,
};

test("a Competition carrying an extra winnerId field is rejected", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitions", {
        ...validCompetition,
        createdBy: actorId,
        // @ts-expect-error -- the winner is a standing, derived from the ledger
        winnerId: actorId,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a Competition carrying an extra completedAt field is rejected", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitions", {
        ...validCompetition,
        createdBy: actorId,
        // @ts-expect-error -- replaced by `status: "ended"`
        completedAt: 1_700_600_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a Competition carrying an extra teamMaxSize field is rejected", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitions", {
        ...validCompetition,
        createdBy: actorId,
        // @ts-expect-error -- folded into config.teamSize
        teamMaxSize: 5,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a Competition carrying an extra scoringConfig field is rejected", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitions", {
        ...validCompetition,
        createdBy: actorId,
        // @ts-expect-error -- folded into config.scoring
        scoringConfig: { tiers: [] },
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a config version carrying an extra updatedAt field is rejected", async () => {
  const t = convexTest(schema, modules);
  const actorId = await seedActor(t);

  const competitionId = await t.run((ctx) =>
    ctx.db.insert("competitions", { ...validCompetition, createdBy: actorId }),
  );

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitionConfigVersions", {
        competitionId,
        version: 1,
        config: baseConfig,
        createdBy: actorId,
        // @ts-expect-error -- append-only rows omit updatedAt; _creationTime is "when"
        updatedAt: 1_700_000_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});
