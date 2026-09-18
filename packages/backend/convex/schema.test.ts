import { convexTest, type TestConvex } from "convex-test";
import { expect, test } from "vitest";

import { CATEGORY_BY_KIND, DEFAULT_PREFERENCES, type NotificationEvent } from "./notifications";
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
// Competition for `competitionRoles.competitionId`. Team-scoped tables also
// need a live Team, so the seed carries one plus the Captain stint that every
// non-deleted Team has, which doubles as the fixture for the membership tests.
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
    const teamId = await ctx.db.insert("teams", {
      competitionId,
      name: "Night Owls",
      joinPolicy: "open",
      createdBy: actorId,
      updatedAt: 1_700_000_000_000,
    });
    const captainId = await ctx.db.insert("teamMembers", {
      teamId,
      userId: actorId,
      competitionId,
      role: "captain",
      joinedAt: 1_700_000_000_000,
      createdBy: actorId,
      updatedAt: 1_700_000_000_000,
    });

    return { actorId, competitionId, teamId, captainId };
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

test("a Team and its live Captain stint round-trip through the schema", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, captainId } = await seedActors(t);

  const [team, captain] = await t.run(async (ctx) => [
    await ctx.db.get(teamId),
    await ctx.db.get(captainId),
  ]);

  expect(team).toMatchObject({
    competitionId,
    name: "Night Owls",
    joinPolicy: "open",
    createdBy: actorId,
  });
  expect(team?.deletedAt).toBeUndefined();
  expect(team?.deletedBy).toBeUndefined();

  expect(captain).toMatchObject({
    teamId,
    userId: actorId,
    competitionId,
    role: "captain",
    joinedAt: 1_700_000_000_000,
  });
  // The live stint: an ended one sets `leftAt`, it is never deleted.
  expect(captain?.leftAt).toBeUndefined();
});

test("an ended membership stint round-trips with leftAt set", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  const id = await t.run(async (ctx) => {
    const leaverId = await ctx.db.insert("users", {
      clerkUserId: "user_leaver",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    });

    return ctx.db.insert("teamMembers", {
      teamId,
      userId: leaverId,
      competitionId,
      role: "member",
      joinedAt: 1_700_000_000_000,
      leftAt: 1_700_000_000_010,
      createdBy: actorId,
      updatedAt: 1_700_000_000_010,
    });
  });

  const member = await t.run((ctx) => ctx.db.get(id));

  expect(member?.role).toBe("member");
  expect(member?.leftAt).toBe(1_700_000_000_010);
});

test("a Team soft-deleted by the cascade round-trips with deletedBy absent", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("teams", {
      competitionId,
      name: "Disbanded",
      joinPolicy: "closed",
      deletedAt: 1_700_000_000_011,
      createdBy: actorId,
      updatedAt: 1_700_000_000_011,
    }),
  );

  const team = await t.run((ctx) => ctx.db.get(id));

  expect(team?.joinPolicy).toBe("closed");
  expect(team?.deletedAt).toBe(1_700_000_000_011);
  // Absent actor = system: the solo Captain's User deletion disbanded it.
  expect(team?.deletedBy).toBeUndefined();
});

// v1's `points`, `lastActivityAt` and `recentActivity` are gone with the ledger
// principle, `maxMembers` was never needed. Each case below is an otherwise-valid
// Team plus exactly one extra key, so the rejection can only come from that key.
const teamFields = {
  name: "Team With Extra Field",
  joinPolicy: "open" as const,
  updatedAt: 1_700_000_000_000,
};

test("a Team carrying an extra points field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("teams", {
        ...teamFields,
        competitionId,
        createdBy: actorId,
        // @ts-expect-error -- nothing stores a point total; standings derive from the ledger
        points: 0,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a Team carrying an extra lastActivityAt field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("teams", {
        ...teamFields,
        competitionId,
        createdBy: actorId,
        // @ts-expect-error -- derived from the ledger, never stored
        lastActivityAt: 1_700_000_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a Team carrying an extra recentActivity field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("teams", {
        ...teamFields,
        competitionId,
        createdBy: actorId,
        // @ts-expect-error -- derived from the ledger, never stored
        recentActivity: [],
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a Team carrying an extra maxMembers field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("teams", {
        ...teamFields,
        competitionId,
        createdBy: actorId,
        // @ts-expect-error -- team size lives in config.teamSize, not on the Team
        maxMembers: 5,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a pending user-initiated join request round-trips through the schema", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("joinRequests", {
      teamId,
      userId: actorId,
      competitionId,
      initiator: "user",
      status: "pending",
      message: "Let me in?",
      expiresAt: 1_700_604_800_000,
      createdBy: actorId,
      updatedAt: 1_700_000_000_000,
    }),
  );

  const request = await t.run((ctx) => ctx.db.get(id));

  expect(request).toMatchObject({
    teamId,
    userId: actorId,
    competitionId,
    initiator: "user",
    status: "pending",
    message: "Let me in?",
    expiresAt: 1_700_604_800_000,
  });
  expect(request?.respondedAt).toBeUndefined();
  expect(request?.respondedBy).toBeUndefined();
  expect(request?.resolutionReason).toBeUndefined();
});

test("a pending team-initiated invite round-trips with no message", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  const id = await t.run(async (ctx) => {
    const inviteeId = await ctx.db.insert("users", {
      clerkUserId: "user_invitee",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    });

    return ctx.db.insert("joinRequests", {
      teamId,
      userId: inviteeId,
      competitionId,
      initiator: "team",
      status: "pending",
      expiresAt: 1_700_604_800_000,
      // The Captain sent it, so `createdBy` and `userId` differ.
      createdBy: actorId,
      updatedAt: 1_700_000_000_000,
    });
  });

  const request = await t.run((ctx) => ctx.db.get(id));

  expect(request?.initiator).toBe("team");
  expect(request?.createdBy).toBe(actorId);
  expect(request?.userId).not.toBe(actorId);
  expect(request?.message).toBeUndefined();
});

test("a request cancelled by the User deletion cascade round-trips with respondedBy absent", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("joinRequests", {
      teamId,
      userId: actorId,
      competitionId,
      initiator: "user",
      status: "cancelled",
      expiresAt: 1_700_604_800_000,
      respondedAt: 1_700_000_000_012,
      resolutionReason: "userDeleted",
      createdBy: actorId,
      updatedAt: 1_700_000_000_012,
    }),
  );

  const request = await t.run((ctx) => ctx.db.get(id));

  expect(request?.status).toBe("cancelled");
  expect(request?.resolutionReason).toBe("userDeleted");
  expect(request?.respondedAt).toBe(1_700_000_000_012);
  // Absent actor = system: the cascade cancelled it silently.
  expect(request?.respondedBy).toBeUndefined();
});

test("a resolutionReason outside the four system literals is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("joinRequests", {
        teamId,
        userId: actorId,
        competitionId,
        initiator: "user",
        status: "cancelled",
        expiresAt: 1_700_604_800_000,
        // @ts-expect-error -- only the four system-initiated cancellations are stored
        resolutionReason: "changedTheirMind",
        createdBy: actorId,
        updatedAt: 1_700_000_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("both teams indexes find the Team", async () => {
  const t = convexTest(schema, modules);
  const { competitionId, teamId } = await seedActors(t);

  const [byCompetition, byCompetitionAndName] = await t.run(async (ctx) => [
    await ctx.db
      .query("teams")
      .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
      .unique(),
    await ctx.db
      .query("teams")
      .withIndex("by_competition_and_name", (q) =>
        q.eq("competitionId", competitionId).eq("name", "Night Owls"),
      )
      .unique(),
  ]);

  expect(byCompetition?._id).toBe(teamId);
  expect(byCompetitionAndName?._id).toBe(teamId);
});

test("all four teamMembers indexes find the stint", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  // A second member, so the queries keyed on a User cannot accidentally match
  // the seeded Captain row.
  const { memberUserId, id } = await t.run(async (ctx) => {
    const memberUserId = await ctx.db.insert("users", {
      clerkUserId: "user_member",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    });

    return {
      memberUserId,
      id: await ctx.db.insert("teamMembers", {
        teamId,
        userId: memberUserId,
        competitionId,
        role: "member",
        joinedAt: 1_700_000_000_000,
        createdBy: actorId,
        updatedAt: 1_700_000_000_000,
      }),
    };
  });

  const [byTeam, byUser, byTeamAndUser, byUserAndCompetition] = await t.run(async (ctx) => [
    await ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect(),
    await ctx.db
      .query("teamMembers")
      .withIndex("by_user", (q) => q.eq("userId", memberUserId))
      .unique(),
    await ctx.db
      .query("teamMembers")
      .withIndex("by_team_and_user", (q) => q.eq("teamId", teamId).eq("userId", memberUserId))
      .unique(),
    await ctx.db
      .query("teamMembers")
      .withIndex("by_user_and_competition", (q) =>
        q.eq("userId", memberUserId).eq("competitionId", competitionId),
      )
      .unique(),
  ]);

  // `by_team` is the whole roster, Captain stint included.
  expect(byTeam.map((row) => row._id)).toContain(id);
  expect(byUser?._id).toBe(id);
  expect(byTeamAndUser?._id).toBe(id);
  expect(byUserAndCompetition?._id).toBe(id);
});

test("all six joinRequests indexes find the request", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("joinRequests", {
      teamId,
      userId: actorId,
      competitionId,
      initiator: "user",
      status: "pending",
      expiresAt: 1_700_604_800_000,
      createdBy: actorId,
      updatedAt: 1_700_000_000_000,
    }),
  );

  const [
    byTeam,
    byUser,
    byTeamAndUserAndStatus,
    byUserAndStatus,
    byCompetitionAndStatus,
    byCreatedByAndStatus,
  ] = await t.run(async (ctx) => [
    await ctx.db
      .query("joinRequests")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .unique(),
    await ctx.db
      .query("joinRequests")
      .withIndex("by_user", (q) => q.eq("userId", actorId))
      .unique(),
    await ctx.db
      .query("joinRequests")
      .withIndex("by_team_and_user_and_status", (q) =>
        q.eq("teamId", teamId).eq("userId", actorId).eq("status", "pending"),
      )
      .unique(),
    await ctx.db
      .query("joinRequests")
      .withIndex("by_user_and_status", (q) => q.eq("userId", actorId).eq("status", "pending"))
      .unique(),
    await ctx.db
      .query("joinRequests")
      .withIndex("by_competition_and_status", (q) =>
        q.eq("competitionId", competitionId).eq("status", "pending"),
      )
      .unique(),
    await ctx.db
      .query("joinRequests")
      .withIndex("by_createdBy_and_status", (q) =>
        q.eq("createdBy", actorId).eq("status", "pending"),
      )
      .unique(),
  ]);

  expect(byTeam?._id).toBe(id);
  expect(byUser?._id).toBe(id);
  expect(byTeamAndUserAndStatus?._id).toBe(id);
  expect(byUserAndStatus?._id).toBe(id);
  expect(byCompetitionAndStatus?._id).toBe(id);
  expect(byCreatedByAndStatus?._id).toBe(id);
});

// Entry-scoped tables all hang off a live Entry, which needs the Team,
// Competition and User `seedActors` already seeds. The roster is two members, so
// the `incomplete`/`pending` distinction has something to hang on. Each
// `participations` row reads its denormalised `teamId`/`competitionId` back off
// the inserted Entry: no validator cross-checks them, so retyping them here is
// how a mismatched fixture would pass unnoticed.
// Overrides are spread rather than assigned: `exactOptionalPropertyTypes` makes
// `reviewedAt: undefined` a type error where the field is `v.optional`.
async function seedEntry(
  t: TestConvex<typeof schema>,
  overrides: {
    entry?: {
      status?: "incomplete" | "pending" | "approved" | "rejected" | "deleted";
      reviewedAt?: number;
      deletedAt?: number;
    };
    participation?: { fulfilledAt?: number };
  } = {},
) {
  const actors = await seedActors(t);

  const seeded = await t.run(async (ctx) => {
    const teammateId = await ctx.db.insert("users", {
      clerkUserId: "user_teammate",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    });
    const entryId = await ctx.db.insert("entries", {
      teamId: actors.teamId,
      competitionId: actors.competitionId,
      tier: "base",
      occurredAt: 1_700_300_000_000,
      description: "Sunrise 5k",
      status: "incomplete",
      createdBy: actors.actorId,
      updatedAt: 1_700_300_000_000,
      ...overrides.entry,
    });

    const entry = await ctx.db.get(entryId);
    if (entry === null) throw new Error("the seeded Entry disappeared");

    const participationIds = [];
    for (const userId of [actors.actorId, teammateId]) {
      participationIds.push(
        await ctx.db.insert("participations", {
          entryId,
          userId,
          teamId: entry.teamId,
          competitionId: entry.competitionId,
          createdBy: actors.actorId,
          updatedAt: 1_700_300_000_000,
          ...overrides.participation,
        }),
      );
    }

    return { teammateId, entryId, participationIds };
  });

  return { ...actors, ...seeded };
}

test("an incomplete Entry with two unfulfilled Participations round-trips", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, teammateId, entryId, participationIds } =
    await seedEntry(t);

  const entry = await t.run((ctx) => ctx.db.get(entryId));
  const participations = await t.run((ctx) =>
    Promise.all(participationIds.map((id) => ctx.db.get(id))),
  );

  expect(entry).toMatchObject({
    teamId,
    competitionId,
    tier: "base",
    occurredAt: 1_700_300_000_000,
    description: "Sunrise 5k",
    status: "incomplete",
    createdBy: actorId,
  });
  expect(entry?.reviewedAt).toBeUndefined();
  expect(entry?.rejectionReason).toBeUndefined();

  expect(participations.map((row) => row?.userId)).toEqual([actorId, teammateId]);
  // Nobody has confirmed yet, which is what keeps the Entry `incomplete`.
  for (const participation of participations) {
    expect(participation).toMatchObject({ entryId, teamId, competitionId });
    expect(participation?.fulfilledAt).toBeUndefined();
  }
});

test("a pending Entry whose whole roster is fulfilled round-trips", async () => {
  const t = convexTest(schema, modules);
  const { entryId, participationIds } = await seedEntry(t, {
    entry: { status: "pending" },
    participation: { fulfilledAt: 1_700_300_000_500 },
  });

  const entry = await t.run((ctx) => ctx.db.get(entryId));
  const participations = await t.run((ctx) =>
    Promise.all(participationIds.map((id) => ctx.db.get(id))),
  );

  expect(entry?.status).toBe("pending");
  for (const participation of participations) {
    expect(participation?.fulfilledAt).toBe(1_700_300_000_500);
  }
});

test("an auto-approved Entry round-trips with reviewedBy absent", async () => {
  const t = convexTest(schema, modules);
  const { entryId } = await seedEntry(t, {
    entry: { status: "approved", reviewedAt: 1_700_300_001_000 },
    participation: { fulfilledAt: 1_700_300_000_500 },
  });

  const entry = await t.run((ctx) => ctx.db.get(entryId));

  expect(entry?.status).toBe("approved");
  expect(entry?.reviewedAt).toBe(1_700_300_001_000);
  // Absent actor = system: `review.entries: auto` approved it.
  expect(entry?.reviewedBy).toBeUndefined();
});

test("an Entry deleted by the cascade round-trips with deletedBy absent", async () => {
  const t = convexTest(schema, modules);
  const { entryId } = await seedEntry(t, {
    entry: { status: "deleted", deletedAt: 1_700_300_002_000 },
  });

  const entry = await t.run((ctx) => ctx.db.get(entryId));

  expect(entry?.status).toBe("deleted");
  expect(entry?.deletedAt).toBe(1_700_300_002_000);
  // Absent actor = system: the last roster member's removal emptied the Entry.
  expect(entry?.deletedBy).toBeUndefined();
});

test("an Entry status outside the five literals is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("entries", {
        teamId,
        competitionId,
        tier: "base",
        occurredAt: 1_700_300_000_000,
        // @ts-expect-error -- deliberately outside the v.union of status literals
        status: "submitted",
        createdBy: actorId,
        updatedAt: 1_700_300_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

// `pointsEarned` is dropped from v1 `activities` and from v1 participations
// alike: nothing stores a point total, standings derive from the ledger. Each
// case below is an otherwise-valid document plus exactly one extra key, so the
// rejection can only come from that key.
const entryFields = {
  tier: "base",
  occurredAt: 1_700_300_000_000,
  status: "incomplete" as const,
  updatedAt: 1_700_300_000_000,
};

test("an Entry carrying an extra pointsEarned field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("entries", {
        ...entryFields,
        teamId,
        competitionId,
        createdBy: actorId,
        // @ts-expect-error -- points live in the ledger, never on the Entry
        pointsEarned: 10,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a Participation carrying an extra pointsEarned field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, entryId } = await seedEntry(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("participations", {
        entryId,
        userId: actorId,
        teamId,
        competitionId,
        createdBy: actorId,
        updatedAt: 1_700_300_000_000,
        // @ts-expect-error -- a member's share of the points is a ledger row
        pointsEarned: 5,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a Participation carrying an extra evidenceStorageIds field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, entryId } = await seedEntry(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("participations", {
        entryId,
        userId: actorId,
        teamId,
        competitionId,
        createdBy: actorId,
        updatedAt: 1_700_300_000_000,
        // @ts-expect-error -- proof lives in `evidence` rows, not an id array
        evidenceStorageIds: [],
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a pendingUpload round-trips with only its storage id and owner", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const { id, storageId } = await t.run(async (ctx) => {
    const storageId = await ctx.storage.store(new Blob(["evidence"]));

    return { storageId, id: await ctx.db.insert("pendingUploads", { storageId, userId: actorId }) };
  });

  const pendingUpload = await t.run((ctx) => ctx.db.get(id));

  expect(pendingUpload).toMatchObject({ storageId, userId: actorId });
});

test("a pendingUpload carrying an extra createdBy field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  await expect(
    t.run(async (ctx) => {
      const storageId = await ctx.storage.store(new Blob(["evidence"]));

      return ctx.db.insert("pendingUploads", {
        storageId,
        userId: actorId,
        // @ts-expect-error -- housekeeping rows carry no audit pair
        createdBy: actorId,
      });
    }),
  ).rejects.toThrow(/Validator error/);
});

test("all six entries indexes find the Entry", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, entryId } = await seedEntry(t, {
    entry: { status: "pending" },
  });

  const found = await t.run(async (ctx) => ({
    byTeam: await ctx.db
      .query("entries")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .unique(),
    byTeamAndStatus: await ctx.db
      .query("entries")
      .withIndex("by_team_and_status", (q) => q.eq("teamId", teamId).eq("status", "pending"))
      .unique(),
    byCompetitionAndStatus: await ctx.db
      .query("entries")
      .withIndex("by_competition_and_status", (q) =>
        q.eq("competitionId", competitionId).eq("status", "pending"),
      )
      .unique(),
    byTeamAndOccurredAt: await ctx.db
      .query("entries")
      .withIndex("by_team_and_occurredAt", (q) =>
        q.eq("teamId", teamId).eq("occurredAt", 1_700_300_000_000),
      )
      .unique(),
    byCompetitionAndOccurredAt: await ctx.db
      .query("entries")
      .withIndex("by_competition_and_occurredAt", (q) =>
        q.eq("competitionId", competitionId).eq("occurredAt", 1_700_300_000_000),
      )
      .unique(),
    byCreator: await ctx.db
      .query("entries")
      .withIndex("by_creator", (q) => q.eq("createdBy", actorId))
      .unique(),
  }));

  for (const row of Object.values(found)) {
    expect(row?._id).toBe(entryId);
  }
});

test("all four participations indexes find the Participation", async () => {
  const t = convexTest(schema, modules);
  // The seeded roster's second member, so the User-keyed queries cannot
  // accidentally match the creator's own row.
  const { competitionId, teammateId, entryId, participationIds } = await seedEntry(t);
  const id = participationIds[1];

  const found = await t.run(async (ctx) => ({
    byEntry: await ctx.db
      .query("participations")
      .withIndex("by_entry", (q) => q.eq("entryId", entryId))
      .collect(),
    byEntryAndUser: await ctx.db
      .query("participations")
      .withIndex("by_entry_and_user", (q) => q.eq("entryId", entryId).eq("userId", teammateId))
      .unique(),
    byUser: await ctx.db
      .query("participations")
      .withIndex("by_user", (q) => q.eq("userId", teammateId))
      .unique(),
    byUserAndCompetition: await ctx.db
      .query("participations")
      .withIndex("by_user_and_competition", (q) =>
        q.eq("userId", teammateId).eq("competitionId", competitionId),
      )
      .unique(),
  }));

  // `by_entry` is the whole roster, the creator's own Participation included.
  expect(found.byEntry.map((row) => row._id)).toEqual(participationIds);
  expect(found.byEntryAndUser?._id).toBe(id);
  expect(found.byUser?._id).toBe(id);
  expect(found.byUserAndCompetition?._id).toBe(id);
});

test("pendingUploads.by_user finds the row", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const id = await t.run(async (ctx) =>
    ctx.db.insert("pendingUploads", {
      storageId: await ctx.storage.store(new Blob(["evidence"])),
      userId: actorId,
    }),
  );

  const found = await t.run((ctx) =>
    ctx.db
      .query("pendingUploads")
      .withIndex("by_user", (q) => q.eq("userId", actorId))
      .unique(),
  );

  expect(found?._id).toBe(id);
});

// A Mission hangs off the Competition alone, so `seedActors`' Competition and
// actor are all it needs. Overrides are spread rather than assigned for the same
// reason as above, and `maxCompletionsPerTeam` is always set: `null` is the
// unlimited case, absent is not a value the table has.
async function seedMission(
  t: TestConvex<typeof schema>,
  overrides: {
    status?: "draft" | "open" | "closed";
    points?: number;
    maxCompletionsPerTeam?: number | null;
  } = {},
) {
  const actors = await seedActors(t);

  const missionId = await t.run((ctx) =>
    ctx.db.insert("missions", {
      competitionId: actors.competitionId,
      title: "Summit selfie",
      description: "Photograph the whole Team at the trig point.",
      startsAt: 1_700_100_000_000,
      endsAt: 1_700_500_000_000,
      points: 50,
      maxCompletionsPerTeam: 1,
      status: "open",
      createdBy: actors.actorId,
      updatedAt: 1_700_100_000_000,
      ...overrides,
    }),
  );

  return { ...actors, missionId };
}

test("a Mission capped at one completion per Team round-trips", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, missionId } = await seedMission(t);

  const mission = await t.run((ctx) => ctx.db.get(missionId));

  expect(mission).toMatchObject({
    competitionId,
    title: "Summit selfie",
    description: "Photograph the whole Team at the trig point.",
    startsAt: 1_700_100_000_000,
    endsAt: 1_700_500_000_000,
    points: 50,
    maxCompletionsPerTeam: 1,
    status: "open",
    createdBy: actorId,
  });
});

test("a Mission open to unlimited completions round-trips with a null cap", async () => {
  const t = convexTest(schema, modules);
  const { missionId } = await seedMission(t, { maxCompletionsPerTeam: null });

  const mission = await t.run((ctx) => ctx.db.get(missionId));

  // `null` is the stored unlimited value, not a missing field.
  expect(mission?.maxCompletionsPerTeam).toBeNull();
});

test("a Mission with maxCompletionsPerTeam omitted is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId } = await seedMission(t);

  await expect(
    t.run((ctx) =>
      // @ts-expect-error -- unlimited is `null`; the field is never absent
      ctx.db.insert("missions", {
        competitionId,
        title: "Bridge crossing",
        description: "Cross every bridge in the old town.",
        startsAt: 1_700_100_000_000,
        endsAt: 1_700_500_000_000,
        points: 25,
        status: "open",
        createdBy: actorId,
        updatedAt: 1_700_100_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

// A MissionClaim hangs off a Mission plus the Team `seedActors` seeds.
// `linkedEntries` says how many Entries of that Team to seed and link: the
// default 0 leaves `linkedEntryIds` the empty array the convention asks for
// rather than an absent field. `reviewedAt` records the review as the seeded
// Reviewer; left out, both review fields stay absent, which is what
// `review.missionClaims: auto` writes.
async function seedMissionClaim(
  t: TestConvex<typeof schema>,
  overrides: {
    mission?: { status?: "draft" | "open" | "closed"; maxCompletionsPerTeam?: number | null };
    claim?: {
      initiator?: "team" | "reviewer";
      status?: "pending" | "approved" | "rejected" | "withdrawn";
      note?: string;
      rejectionReason?: string;
    };
    linkedEntries?: number;
    reviewedAt?: number;
  } = {},
) {
  const seeded = await seedMission(t, overrides.mission);

  const claim = await t.run(async (ctx) => {
    const reviewerId = await ctx.db.insert("users", {
      clerkUserId: "user_reviewer",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    });

    const linkedEntryIds = [];
    for (let i = 0; i < (overrides.linkedEntries ?? 0); i += 1) {
      linkedEntryIds.push(
        await ctx.db.insert("entries", {
          teamId: seeded.teamId,
          competitionId: seeded.competitionId,
          tier: "base",
          occurredAt: 1_700_300_000_000 + i,
          status: "approved",
          createdBy: seeded.actorId,
          updatedAt: 1_700_300_000_000,
        }),
      );
    }

    const missionClaimId = await ctx.db.insert("missionClaims", {
      missionId: seeded.missionId,
      teamId: seeded.teamId,
      competitionId: seeded.competitionId,
      initiator: "team",
      status: "pending",
      note: "We tagged the trig point at dawn.",
      linkedEntryIds,
      createdBy: seeded.actorId,
      updatedAt: 1_700_400_000_000,
      ...overrides.claim,
      ...(overrides.reviewedAt === undefined
        ? {}
        : { reviewedAt: overrides.reviewedAt, reviewedBy: reviewerId }),
    });

    return { reviewerId, missionClaimId, linkedEntryIds };
  });

  return { ...seeded, ...claim };
}

test("a team-initiated pending MissionClaim round-trips", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, missionId, missionClaimId } = await seedMissionClaim(t);

  const claim = await t.run((ctx) => ctx.db.get(missionClaimId));

  expect(claim).toMatchObject({
    missionId,
    teamId,
    competitionId,
    initiator: "team",
    status: "pending",
    note: "We tagged the trig point at dawn.",
    // Nothing linked yet: an empty list, never an absent field.
    linkedEntryIds: [],
    createdBy: actorId,
  });
  expect(claim?.reviewedAt).toBeUndefined();
  expect(claim?.reviewedBy).toBeUndefined();
  expect(claim?.rejectionReason).toBeUndefined();
});

test("a reviewer-recorded approved MissionClaim round-trips with its linked Entries", async () => {
  const t = convexTest(schema, modules);
  const { missionClaimId, linkedEntryIds, reviewerId } = await seedMissionClaim(t, {
    claim: { initiator: "reviewer", status: "approved" },
    linkedEntries: 2,
    reviewedAt: 1_700_400_500_000,
  });

  const claim = await t.run((ctx) => ctx.db.get(missionClaimId));

  expect(linkedEntryIds).toHaveLength(2);
  expect(claim).toMatchObject({
    // Recorded by a Reviewer, so it is born `approved` rather than `pending`.
    initiator: "reviewer",
    status: "approved",
    reviewedAt: 1_700_400_500_000,
    reviewedBy: reviewerId,
  });
  expect(claim?.linkedEntryIds).toEqual(linkedEntryIds);
});

test("a MissionClaim withdrawn by the claiming Team round-trips", async () => {
  const t = convexTest(schema, modules);
  const { missionClaimId } = await seedMissionClaim(t, { claim: { status: "withdrawn" } });

  const claim = await t.run((ctx) => ctx.db.get(missionClaimId));

  expect(claim?.status).toBe("withdrawn");
  // Withdrawal is the Team's own act, so no review was ever recorded.
  expect(claim?.reviewedAt).toBeUndefined();
  expect(claim?.reviewedBy).toBeUndefined();
});

test("a MissionClaim initiated by an organizer is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, missionId } = await seedMission(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("missionClaims", {
        missionId,
        teamId,
        competitionId,
        // @ts-expect-error -- renamed to `reviewer` in T10; `organizer` is gone
        initiator: "organizer",
        status: "approved",
        linkedEntryIds: [],
        createdBy: actorId,
        updatedAt: 1_700_400_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("Evidence owned by a Participation round-trips", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, participationIds } = await seedEntry(t);
  const [participationId] = participationIds;
  if (participationId === undefined) throw new Error("the seeded roster is empty");

  const { id, storageId } = await t.run(async (ctx) => {
    const storageId = await ctx.storage.store(new Blob(["proof"]));

    return {
      storageId,
      id: await ctx.db.insert("evidence", {
        owner: { kind: "participation", participationId },
        competitionId,
        kind: "image",
        storageId,
        createdBy: actorId,
        updatedAt: 1_700_300_000_000,
      }),
    };
  });

  const evidence = await t.run((ctx) => ctx.db.get(id));

  expect(evidence).toMatchObject({
    owner: { kind: "participation", participationId },
    competitionId,
    kind: "image",
    storageId,
    createdBy: actorId,
  });
});

test("Evidence owned by a MissionClaim round-trips", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, missionClaimId } = await seedMissionClaim(t);

  const { id, storageId } = await t.run(async (ctx) => {
    const storageId = await ctx.storage.store(new Blob(["proof"]));

    return {
      storageId,
      id: await ctx.db.insert("evidence", {
        owner: { kind: "missionClaim", missionClaimId },
        competitionId,
        kind: "image",
        storageId,
        createdBy: actorId,
        updatedAt: 1_700_400_000_000,
      }),
    };
  });

  const evidence = await t.run((ctx) => ctx.db.get(id));

  expect(evidence).toMatchObject({
    owner: { kind: "missionClaim", missionClaimId },
    competitionId,
    kind: "image",
    storageId,
    createdBy: actorId,
  });
});

test("Evidence whose owner carries no kind is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, participationIds } = await seedEntry(t);
  const [participationId] = participationIds;
  if (participationId === undefined) throw new Error("the seeded roster is empty");

  await expect(
    t.run(async (ctx) =>
      ctx.db.insert("evidence", {
        // @ts-expect-error -- the discriminant is what makes one parent true
        owner: { participationId },
        competitionId,
        kind: "image",
        storageId: await ctx.storage.store(new Blob(["proof"])),
        createdBy: actorId,
        updatedAt: 1_700_300_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("Evidence of a kind outside image is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, participationIds } = await seedEntry(t);
  const [participationId] = participationIds;
  if (participationId === undefined) throw new Error("the seeded roster is empty");

  await expect(
    t.run(async (ctx) =>
      ctx.db.insert("evidence", {
        owner: { kind: "participation", participationId },
        competitionId,
        // @ts-expect-error -- `image` is the only grounded format today
        kind: "video",
        storageId: await ctx.storage.store(new Blob(["proof"])),
        createdBy: actorId,
        updatedAt: 1_700_300_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("both missions indexes find the Mission", async () => {
  const t = convexTest(schema, modules);
  const { competitionId, missionId } = await seedMission(t);

  const found = await t.run(async (ctx) => ({
    byCompetition: await ctx.db
      .query("missions")
      .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
      .unique(),
    byCompetitionAndStatus: await ctx.db
      .query("missions")
      .withIndex("by_competition_and_status", (q) =>
        q.eq("competitionId", competitionId).eq("status", "open"),
      )
      .unique(),
  }));

  for (const row of Object.values(found)) {
    expect(row?._id).toBe(missionId);
  }
});

test("all four missionClaims indexes find the MissionClaim", async () => {
  const t = convexTest(schema, modules);
  const { competitionId, teamId, missionId, missionClaimId } = await seedMissionClaim(t);

  const found = await t.run(async (ctx) => ({
    byMissionAndTeam: await ctx.db
      .query("missionClaims")
      .withIndex("by_mission_and_team", (q) => q.eq("missionId", missionId).eq("teamId", teamId))
      .unique(),
    byMissionAndStatus: await ctx.db
      .query("missionClaims")
      .withIndex("by_mission_and_status", (q) =>
        q.eq("missionId", missionId).eq("status", "pending"),
      )
      .unique(),
    byCompetitionAndStatus: await ctx.db
      .query("missionClaims")
      .withIndex("by_competition_and_status", (q) =>
        q.eq("competitionId", competitionId).eq("status", "pending"),
      )
      .unique(),
    byTeam: await ctx.db
      .query("missionClaims")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .unique(),
  }));

  for (const row of Object.values(found)) {
    expect(row?._id).toBe(missionClaimId);
  }
});

test("all three evidence indexes find the row for each owner variant", async () => {
  const t = convexTest(schema, modules);
  // Two Competitions in one database, one Evidence row hanging off each owner
  // variant, so each owner index has to skip the other variant's row to pass.
  const entrySeed = await seedEntry(t);
  const [participationId] = entrySeed.participationIds;
  if (participationId === undefined) throw new Error("the seeded roster is empty");
  const claimSeed = await seedMissionClaim(t);

  const seeded = await t.run(async (ctx) => {
    const claimStorageId = await ctx.storage.store(new Blob(["mission proof"]));

    return {
      claimStorageId,
      participationEvidenceId: await ctx.db.insert("evidence", {
        owner: { kind: "participation", participationId },
        competitionId: entrySeed.competitionId,
        kind: "image",
        storageId: await ctx.storage.store(new Blob(["entry proof"])),
        createdBy: entrySeed.actorId,
        updatedAt: 1_700_300_000_000,
      }),
      claimEvidenceId: await ctx.db.insert("evidence", {
        owner: { kind: "missionClaim", missionClaimId: claimSeed.missionClaimId },
        competitionId: claimSeed.competitionId,
        kind: "image",
        storageId: claimStorageId,
        createdBy: claimSeed.actorId,
        updatedAt: 1_700_400_000_000,
      }),
    };
  });

  const found = await t.run(async (ctx) => ({
    byParticipation: await ctx.db
      .query("evidence")
      .withIndex("by_participation", (q) => q.eq("owner.participationId", participationId))
      .unique(),
    byMissionClaim: await ctx.db
      .query("evidence")
      .withIndex("by_mission_claim", (q) => q.eq("owner.missionClaimId", claimSeed.missionClaimId))
      .unique(),
    byStorage: await ctx.db
      .query("evidence")
      .withIndex("by_storage", (q) => q.eq("storageId", seeded.claimStorageId))
      .unique(),
  }));

  expect(found.byParticipation?._id).toBe(seeded.participationEvidenceId);
  expect(found.byMissionClaim?._id).toBe(seeded.claimEvidenceId);
  expect(found.byStorage?._id).toBe(seeded.claimEvidenceId);
});

// Entry-sourced ledger rows carry the full award snapshot; every field is the
// value the split was computed from, not something scoring reads back
// ([ADR-0003](../../../docs/adr/0003-integer-per-participation-award-split.md)).
// The seeded roster is two fulfilled members, so a 10-point tier splits 5/5 and
// `shareIndex` is the roster declaration order `participations` was inserted in.
const entryBasis = {
  configVersion: 1,
  tierKey: "base",
  tierPoints: 10,
  groupQualified: false,
  fulfilledCount: 2,
  teamSize: 2,
};

test("Entry approval's two per-Participation ledger rows round-trip", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, teammateId, entryId, participationIds } =
    await seedEntry(t, {
      entry: { status: "approved", reviewedAt: 1_700_300_001_000 },
      participation: { fulfilledAt: 1_700_300_000_500 },
    });

  const ids = await t.run(async (ctx) =>
    Promise.all(
      participationIds.map((participationId, shareIndex) =>
        ctx.db.insert("ledger", {
          competitionId,
          teamId,
          userId: shareIndex === 0 ? actorId : teammateId,
          amount: 5,
          source: { kind: "entry", entryId, participationId },
          basis: { ...entryBasis, shareIndex },
          occurredAt: 1_700_300_000_000,
          createdBy: actorId,
        }),
      ),
    ),
  );

  const rows = await t.run((ctx) => Promise.all(ids.map((id) => ctx.db.get(id))));

  expect(rows.map((row) => row?.userId)).toEqual([actorId, teammateId]);
  rows.forEach((row, shareIndex) => {
    expect(row).toMatchObject({
      competitionId,
      teamId,
      amount: 5,
      source: { kind: "entry", entryId, participationId: participationIds[shareIndex] },
      basis: { ...entryBasis, shareIndex },
      // Copied from the Entry, not the approval instant.
      occurredAt: 1_700_300_000_000,
      createdBy: actorId,
    });
    // Not a reversal, and only reversals carry a reason.
    expect(row?.reversalOf).toBeUndefined();
    expect(row?.reason).toBeUndefined();
  });
});

test("MissionClaim approval's single Team-level ledger row round-trips", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, missionClaimId, reviewerId } = await seedMissionClaim(t, {
    claim: { status: "approved" },
    reviewedAt: 1_700_400_500_000,
  });

  const id = await t.run((ctx) =>
    ctx.db.insert("ledger", {
      competitionId,
      teamId,
      amount: 50,
      source: { kind: "missionClaim", missionClaimId },
      // The Mission's own points, not anything the config says.
      basis: { missionPoints: 50 },
      occurredAt: 1_700_400_500_000,
      createdBy: reviewerId,
    }),
  );

  const row = await t.run((ctx) => ctx.db.get(id));

  expect(row).toMatchObject({
    competitionId,
    teamId,
    amount: 50,
    source: { kind: "missionClaim", missionClaimId },
    basis: { missionPoints: 50 },
    occurredAt: 1_700_400_500_000,
    createdBy: reviewerId,
  });
  // Team-level award: nobody's personal total moves.
  expect(row?.userId).toBeUndefined();
  expect(actorId).not.toBe(reviewerId);
});

test("a reversal of an award round-trips with the award's fields negated", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, missionClaimId, reviewerId } = await seedMissionClaim(t, {
    claim: { status: "rejected", rejectionReason: "The photo is of another Team." },
    reviewedAt: 1_700_400_600_000,
  });

  const { awardId, reversalId } = await t.run(async (ctx) => {
    const awardId = await ctx.db.insert("ledger", {
      competitionId,
      teamId,
      amount: 50,
      source: { kind: "missionClaim", missionClaimId },
      basis: { missionPoints: 50 },
      occurredAt: 1_700_400_500_000,
      createdBy: actorId,
    });

    return {
      awardId,
      // Source, teamId, occurredAt and basis are copied; only `amount` flips.
      reversalId: await ctx.db.insert("ledger", {
        competitionId,
        teamId,
        amount: -50,
        source: { kind: "missionClaim", missionClaimId },
        reversalOf: awardId,
        reason: "The photo is of another Team.",
        basis: { missionPoints: 50 },
        occurredAt: 1_700_400_500_000,
        createdBy: reviewerId,
      }),
    };
  });

  const reversal = await t.run((ctx) => ctx.db.get(reversalId));

  expect(reversal).toMatchObject({
    amount: -50,
    reversalOf: awardId,
    reason: "The photo is of another Team.",
    source: { kind: "missionClaim", missionClaimId },
    basis: { missionPoints: 50 },
    occurredAt: 1_700_400_500_000,
    createdBy: reviewerId,
  });
});

test("a manual adjustment round-trips with its reason and an empty basis", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("ledger", {
      competitionId,
      teamId,
      userId: actorId,
      amount: -25,
      source: { kind: "adjustment", reason: "Penalty: unsafe route." },
      // Nothing was computed, so there is nothing to snapshot.
      basis: {},
      occurredAt: 1_700_500_000_000,
      createdBy: actorId,
    }),
  );

  const row = await t.run((ctx) => ctx.db.get(id));

  expect(row).toMatchObject({
    userId: actorId,
    amount: -25,
    source: { kind: "adjustment", reason: "Penalty: unsafe route." },
    basis: {},
    createdBy: actorId,
  });
});

test("a ledger row carrying an extra updatedAt field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("ledger", {
        competitionId,
        teamId,
        amount: 10,
        source: { kind: "adjustment", reason: "Goodwill." },
        basis: {},
        occurredAt: 1_700_500_000_000,
        createdBy: actorId,
        // @ts-expect-error -- append-only: a row is never updated, so never stamped
        updatedAt: 1_700_500_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a ledger row whose source carries no kind is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId, entryId, participationIds } = await seedEntry(t);
  const [participationId] = participationIds;
  if (participationId === undefined) throw new Error("the seeded roster is empty");

  await expect(
    t.run((ctx) =>
      ctx.db.insert("ledger", {
        competitionId,
        teamId,
        userId: actorId,
        amount: 5,
        // @ts-expect-error -- the discriminant is what names the writer
        source: { entryId, participationId },
        basis: { ...entryBasis, shareIndex: 0 },
        occurredAt: 1_700_300_000_000,
        createdBy: actorId,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a ledger row omitting createdBy is rejected", async () => {
  const t = convexTest(schema, modules);
  const { competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      // @ts-expect-error -- every row names the User whose act caused the write
      ctx.db.insert("ledger", {
        competitionId,
        teamId,
        amount: 10,
        source: { kind: "adjustment", reason: "Goodwill." },
        basis: {},
        occurredAt: 1_700_500_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a ledger row omitting basis is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      // @ts-expect-error -- the adjustment snapshot is `{}`, never an absent field
      ctx.db.insert("ledger", {
        competitionId,
        teamId,
        amount: 10,
        source: { kind: "adjustment", reason: "Goodwill." },
        occurredAt: 1_700_500_000_000,
        createdBy: actorId,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("all five ledger indexes find the row for each source variant", async () => {
  const t = convexTest(schema, modules);
  // Two Competitions in one database: the Entry award lands in the first, the
  // MissionClaim award, an adjustment and that adjustment's reversal in the
  // second, so each index has to skip rows of the other source variants to pass.
  const entrySeed = await seedEntry(t, {
    entry: { status: "approved", reviewedAt: 1_700_300_001_000 },
    participation: { fulfilledAt: 1_700_300_000_500 },
  });
  const [participationId] = entrySeed.participationIds;
  if (participationId === undefined) throw new Error("the seeded roster is empty");
  const claimSeed = await seedMissionClaim(t, { claim: { status: "approved" } });

  const seeded = await t.run(async (ctx) => {
    const adjustmentId = await ctx.db.insert("ledger", {
      competitionId: claimSeed.competitionId,
      teamId: claimSeed.teamId,
      amount: 5,
      source: { kind: "adjustment", reason: "Goodwill." },
      basis: {},
      occurredAt: 1_700_500_000_000,
      createdBy: claimSeed.actorId,
    });

    return {
      adjustmentId,
      entryLedgerId: await ctx.db.insert("ledger", {
        competitionId: entrySeed.competitionId,
        teamId: entrySeed.teamId,
        userId: entrySeed.actorId,
        amount: 5,
        source: { kind: "entry", entryId: entrySeed.entryId, participationId },
        basis: { ...entryBasis, shareIndex: 0 },
        occurredAt: 1_700_300_000_000,
        createdBy: entrySeed.actorId,
      }),
      claimLedgerId: await ctx.db.insert("ledger", {
        competitionId: claimSeed.competitionId,
        teamId: claimSeed.teamId,
        amount: 50,
        source: { kind: "missionClaim", missionClaimId: claimSeed.missionClaimId },
        basis: { missionPoints: 50 },
        occurredAt: 1_700_400_500_000,
        createdBy: claimSeed.actorId,
      }),
      reversalId: await ctx.db.insert("ledger", {
        competitionId: claimSeed.competitionId,
        teamId: claimSeed.teamId,
        amount: -5,
        source: { kind: "adjustment", reason: "Goodwill." },
        reversalOf: adjustmentId,
        reason: "Awarded to the wrong Team.",
        basis: {},
        occurredAt: 1_700_500_000_000,
        createdBy: claimSeed.actorId,
      }),
    };
  });

  const found = await t.run(async (ctx) => ({
    byCompetitionAndTeam: await ctx.db
      .query("ledger")
      .withIndex("by_competition_and_team", (q) =>
        q.eq("competitionId", entrySeed.competitionId).eq("teamId", entrySeed.teamId),
      )
      .unique(),
    byCompetitionAndUser: await ctx.db
      .query("ledger")
      .withIndex("by_competition_and_user", (q) =>
        q.eq("competitionId", entrySeed.competitionId).eq("userId", entrySeed.actorId),
      )
      .unique(),
    byEntry: await ctx.db
      .query("ledger")
      .withIndex("by_entry", (q) => q.eq("source.entryId", entrySeed.entryId))
      .unique(),
    byMissionClaim: await ctx.db
      .query("ledger")
      .withIndex("by_mission_claim", (q) =>
        q.eq("source.missionClaimId", claimSeed.missionClaimId),
      )
      .unique(),
    byReversalOf: await ctx.db
      .query("ledger")
      .withIndex("by_reversal_of", (q) => q.eq("reversalOf", seeded.adjustmentId))
      .unique(),
  }));

  expect(found.byCompetitionAndTeam?._id).toBe(seeded.entryLedgerId);
  expect(found.byCompetitionAndUser?._id).toBe(seeded.entryLedgerId);
  expect(found.byEntry?._id).toBe(seeded.entryLedgerId);
  expect(found.byMissionClaim?._id).toBe(seeded.claimLedgerId);
  expect(found.byReversalOf?._id).toBe(seeded.reversalId);
});

// Every payload id the Catalogue names, on one Competition: the MissionClaim
// seed brings the Team, the Mission, the MissionClaim and one linked Entry, and
// this adds the JoinRequest and the ledger row the remaining kinds point at.
async function seedNotificationTargets(t: TestConvex<typeof schema>) {
  const seeded = await seedMissionClaim(t, { linkedEntries: 1 });
  const [entryId] = seeded.linkedEntryIds;
  if (entryId === undefined) throw new Error("the seeded claim has no linked Entry");

  const targets = await t.run(async (ctx) => ({
    joinRequestId: await ctx.db.insert("joinRequests", {
      teamId: seeded.teamId,
      userId: seeded.reviewerId,
      competitionId: seeded.competitionId,
      initiator: "user" as const,
      status: "pending" as const,
      expiresAt: 1_700_600_000_000,
      createdBy: seeded.reviewerId,
      updatedAt: 1_700_000_000_000,
    }),
    ledgerId: await ctx.db.insert("ledger", {
      competitionId: seeded.competitionId,
      teamId: seeded.teamId,
      amount: -25,
      source: { kind: "adjustment" as const, reason: "Penalty: unsafe route." },
      basis: {},
      occurredAt: 1_700_500_000_000,
      createdBy: seeded.actorId,
    }),
  }));

  return { ...seeded, entryId, ...targets };
}

// One event per row of the Catalogue table in docs/storage-schema.md, in its
// order. Typed as the union, so a payload field the validator does not have —
// or one it requires and this omits — fails typecheck rather than the run.
function catalogueEvents(
  seeded: Awaited<ReturnType<typeof seedNotificationTargets>>,
): NotificationEvent[] {
  const { joinRequestId, teamId, reviewerId, entryId, missionClaimId, missionId, ledgerId } =
    seeded;

  return [
    { kind: "joinRequestReceived", joinRequestId, teamId, userId: reviewerId },
    { kind: "inviteReceived", joinRequestId, teamId },
    { kind: "joinRequestAccepted", teamId },
    { kind: "joinRequestRejected", teamId },
    { kind: "inviteAccepted", teamId, userId: reviewerId },
    { kind: "memberJoined", teamId, userId: reviewerId },
    { kind: "memberLeft", teamId, userId: reviewerId },
    { kind: "memberRemoved", teamId },
    { kind: "captaincyTransferred", teamId },
    { kind: "teamDeleted", teamId },
    { kind: "participationRequested", entryId, teamId },
    { kind: "entryApproved", entryId, teamId, amount: 5, teamAmount: 15, groupQualified: true },
    {
      kind: "entryRejected",
      entryId,
      teamId,
      reason: "The photo is of another Team.",
      reversed: true,
    },
    { kind: "missionClaimApproved", missionClaimId, missionId, teamId, amount: 50 },
    {
      kind: "missionClaimRejected",
      missionClaimId,
      missionId,
      teamId,
      reason: "The trig point is outside the route.",
      reversed: false,
    },
    {
      kind: "adjustmentPosted",
      ledgerId,
      teamId,
      amount: -25,
      reason: "Penalty: unsafe route.",
      reversal: false,
    },
    { kind: "missionOpened", missionId },
    { kind: "competitionStarted" },
    { kind: "competitionEnded", teamId, rank: 2, teamTotal: 310 },
    // System scope: the one case with no Competition.
    { kind: "roleGranted", grant: { scope: "system", role: "organizer" } },
    { kind: "roleRevoked", grant: { scope: "competition", role: "reviewer" } },
  ];
}

test("one notifications row per catalogue kind round-trips through the schema", async () => {
  const t = convexTest(schema, modules);
  const seeded = await seedNotificationTargets(t);
  const events = catalogueEvents(seeded);

  // The catalogue is 21 kinds, and this list is exactly it — `CATEGORY_BY_KIND`
  // is exhaustive over the union, so comparing against its keys catches both a
  // kind this test forgot and one the validator grew without a category.
  expect(events).toHaveLength(21);
  expect(events.map((event) => event.kind).sort()).toEqual(Object.keys(CATEGORY_BY_KIND).sort());

  const ids = await t.run(async (ctx) =>
    Promise.all(
      events.map((event) =>
        ctx.db.insert("notifications", {
          userId: seeded.actorId,
          event,
          updatedAt: 1_700_600_000_000,
          // A `scope: "system"` role event has no Competition, and this one is
          // the deletion cascade's, which has no actor either.
          ...(event.kind === "roleGranted"
            ? {}
            : { competitionId: seeded.competitionId, actorId: seeded.reviewerId }),
        }),
      ),
    ),
  );

  const rows = await t.run((ctx) => Promise.all(ids.map((id) => ctx.db.get(id))));

  expect(rows.map((row) => row?.event)).toEqual(events);
  expect(rows.every((row) => row?.userId === seeded.actorId)).toBe(true);
});

test("a system-scope roleGranted round-trips with competitionId and actorId absent", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("notifications", {
      userId: actorId,
      event: { kind: "roleGranted", grant: { scope: "system", role: "admin" } },
      updatedAt: 1_700_600_000_000,
    }),
  );

  const row = await t.run((ctx) => ctx.db.get(id));

  expect(row?.event).toEqual({ kind: "roleGranted", grant: { scope: "system", role: "admin" } });
  // Platform-wide grant, system-triggered: neither optional id is written.
  expect(row?.competitionId).toBeUndefined();
  expect(row?.actorId).toBeUndefined();
  expect(row?.readAt).toBeUndefined();
});

test("an entryApproved row round-trips with the recipient's Award and the Entry total", async () => {
  const t = convexTest(schema, modules);
  const seeded = await seedNotificationTargets(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("notifications", {
      userId: seeded.actorId,
      competitionId: seeded.competitionId,
      actorId: seeded.reviewerId,
      event: {
        kind: "entryApproved",
        entryId: seeded.entryId,
        teamId: seeded.teamId,
        // The recipient's own share, then the Entry total, then whether the
        // Entry satisfied `scoring.groupRule`.
        amount: 5,
        teamAmount: 15,
        groupQualified: true,
      },
      readAt: 1_700_600_100_000,
      updatedAt: 1_700_600_100_000,
    }),
  );

  const row = await t.run((ctx) => ctx.db.get(id));

  expect(row).toMatchObject({
    userId: seeded.actorId,
    competitionId: seeded.competitionId,
    actorId: seeded.reviewerId,
    event: {
      kind: "entryApproved",
      entryId: seeded.entryId,
      teamId: seeded.teamId,
      amount: 5,
      teamAmount: 15,
      groupQualified: true,
    },
    readAt: 1_700_600_100_000,
  });
});

test("a notifications row whose event kind is outside the catalogue is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("notifications", {
        userId: actorId,
        competitionId,
        // @ts-expect-error -- v1's 21 names are all replaced; `kind` is the type
        event: { kind: "activity_approved", teamId },
        updatedAt: 1_700_600_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a notifications row carrying an extra deletedAt field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("notifications", {
        userId: actorId,
        competitionId,
        event: { kind: "captaincyTransferred", teamId },
        updatedAt: 1_700_600_000_000,
        // @ts-expect-error -- `readAt` is the only state; dismissing marks read
        deletedAt: 1_700_600_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a notifications row carrying an extra title field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("notifications", {
        userId: actorId,
        competitionId,
        event: { kind: "captaincyTransferred", teamId },
        updatedAt: 1_700_600_000_000,
        // @ts-expect-error -- text is rendered from `event` in the recipient's locale
        title: "You are the Captain",
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a notifications row carrying an extra createdBy field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("notifications", {
        userId: actorId,
        competitionId,
        event: { kind: "captaincyTransferred", teamId },
        updatedAt: 1_700_600_000_000,
        // @ts-expect-error -- `actorId` replaces it, and is absent for system events
        createdBy: actorId,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a notifications row carrying an extra actionUrl field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId, competitionId, teamId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("notifications", {
        userId: actorId,
        competitionId,
        event: { kind: "captaincyTransferred", teamId },
        updatedAt: 1_700_600_000_000,
        // @ts-expect-error -- the client routes from `kind` plus the ids
        actionUrl: "/teams/night-owls",
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("all three notifications indexes find the row", async () => {
  const t = convexTest(schema, modules);
  // Two Competitions in one database, every row for the same recipient, so each
  // index has to skip rows the others match.
  const first = await seedActors(t);
  const second = await seedActors(t);

  const seeded = await t.run(async (ctx) => ({
    unreadId: await ctx.db.insert("notifications", {
      userId: first.actorId,
      competitionId: first.competitionId,
      event: { kind: "captaincyTransferred", teamId: first.teamId },
      updatedAt: 1_700_600_000_000,
    }),
    readId: await ctx.db.insert("notifications", {
      userId: first.actorId,
      competitionId: first.competitionId,
      event: { kind: "joinRequestAccepted", teamId: first.teamId },
      readAt: 1_700_600_200_000,
      updatedAt: 1_700_600_200_000,
    }),
    otherCompetitionId: await ctx.db.insert("notifications", {
      userId: first.actorId,
      competitionId: second.competitionId,
      event: { kind: "memberRemoved", teamId: second.teamId },
      readAt: 1_700_600_300_000,
      updatedAt: 1_700_600_300_000,
    }),
  }));

  const found = await t.run(async (ctx) => ({
    byUser: await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", first.actorId))
      .collect(),
    // The unread count reads exactly this: recipient plus a missing `readAt`.
    byUserAndReadAt: await ctx.db
      .query("notifications")
      .withIndex("by_user_and_readAt", (q) =>
        q.eq("userId", first.actorId).eq("readAt", undefined),
      )
      .unique(),
    byUserAndCompetition: await ctx.db
      .query("notifications")
      .withIndex("by_user_and_competition", (q) =>
        q.eq("userId", first.actorId).eq("competitionId", second.competitionId),
      )
      .unique(),
  }));

  expect(found.byUser.map((row) => row._id).sort()).toEqual(
    [seeded.unreadId, seeded.readId, seeded.otherCompetitionId].sort(),
  );
  expect(found.byUserAndReadAt?._id).toBe(seeded.unreadId);
  expect(found.byUserAndCompetition?._id).toBe(seeded.otherCompetitionId);
});

test("a notificationPreferences row with all four categories set round-trips", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("notificationPreferences", {
      userId: actorId,
      // A UI master switch writes all four; there is no global mute flag.
      categories: {
        team: { push: false },
        review: { push: true },
        competition: { push: false },
        roles: { push: true },
      },
      updatedAt: 1_700_700_000_000,
    }),
  );

  const row = await t.run((ctx) => ctx.db.get(id));

  expect(row).toMatchObject({
    userId: actorId,
    categories: {
      team: { push: false },
      review: { push: true },
      competition: { push: false },
      roles: { push: true },
    },
    updatedAt: 1_700_700_000_000,
  });
});

test("a notificationPreferences row muting one category round-trips with the rest absent", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("notificationPreferences", {
      userId: actorId,
      categories: { review: { push: false } },
      updatedAt: 1_700_700_000_000,
    }),
  );

  const row = await t.run((ctx) => ctx.db.get(id));

  // An absent key means the default, exactly as an absent row does.
  expect(row?.categories).toEqual({ review: { push: false } });
  expect(row?.categories.team).toBeUndefined();
  expect(row?.categories.competition).toBeUndefined();
  expect(row?.categories.roles).toBeUndefined();
  expect(DEFAULT_PREFERENCES.review.push).toBe(true);
});

test("a notificationPreferences row with an empty categories object round-trips", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const id = await t.run((ctx) =>
    ctx.db.insert("notificationPreferences", {
      userId: actorId,
      // Every key optional: `{}` is a row that has not overridden anything.
      categories: {},
      updatedAt: 1_700_700_000_000,
    }),
  );

  const row = await t.run((ctx) => ctx.db.get(id));

  expect(row?.categories).toEqual({});
});

test("a notificationPreferences row carrying an unknown category is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("notificationPreferences", {
        userId: actorId,
        // @ts-expect-error -- the four categories are the whole vocabulary
        categories: { missions: { push: true } },
        updatedAt: 1_700_700_000_000,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("a notificationPreferences row carrying an extra createdBy field is rejected", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("notificationPreferences", {
        userId: actorId,
        categories: { roles: { push: false } },
        updatedAt: 1_700_700_000_000,
        // @ts-expect-error -- the only writer is the User this row is about
        createdBy: actorId,
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});

test("notificationPreferences.by_user finds the row", async () => {
  const t = convexTest(schema, modules);
  const { actorId } = await seedActors(t);

  const seeded = await t.run(async (ctx) => {
    const otherUserId = await ctx.db.insert("users", {
      clerkUserId: "user_other",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
    });
    await ctx.db.insert("notificationPreferences", {
      userId: otherUserId,
      categories: { team: { push: false } },
      updatedAt: 1_700_700_000_000,
    });

    return ctx.db.insert("notificationPreferences", {
      userId: actorId,
      categories: { competition: { push: false } },
      updatedAt: 1_700_700_000_000,
    });
  });

  const found = await t.run((ctx) =>
    ctx.db
      .query("notificationPreferences")
      .withIndex("by_user", (q) => q.eq("userId", actorId))
      .unique(),
  );

  expect(found?._id).toBe(seeded);
});
