import { can, type Grants } from "@urban-legends/domain";
import { convexTest, type TestConvex } from "convex-test";
import { ConvexError } from "convex/values";
import { describe, expect, test } from "vitest";

import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { require } from "./authority";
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

type T = TestConvex<typeof schema>;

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
function seedUser(t: T, clerkUserId: string, extra: { deletedAt?: number } = {}) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000, ...extra }),
  );
}

function seedCompetition(t: T, createdBy: Id<"users">, status: Doc<"competitions">["status"]) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name: `Urban Legends (${status})`,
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

function seedTeam(t: T, competitionId: Id<"competitions">, createdBy: Id<"users">, name: string) {
  return t.run((ctx) =>
    ctx.db.insert("teams", { competitionId, name, joinPolicy: "open", createdBy, updatedAt: 1000 }),
  );
}

async function seedTeamMember(
  t: T,
  userId: Id<"users">,
  teamId: Id<"teams">,
  role: Doc<"teamMembers">["role"],
  extra: { leftAt?: number } = {},
) {
  await t.run(async (ctx) => {
    const team = await ctx.db.get("teams", teamId);
    await ctx.db.insert("teamMembers", {
      teamId,
      userId,
      competitionId: team!.competitionId,
      role,
      joinedAt: 1000,
      createdBy: userId,
      updatedAt: 1000,
      ...extra,
    });
  });
}

async function seedSystemRole(
  t: T,
  userId: Id<"users">,
  role: Doc<"systemRoles">["role"],
  extra: { revokedAt?: number } = {},
) {
  await t.run((ctx) =>
    ctx.db.insert("systemRoles", { userId, role, createdBy: userId, updatedAt: 1000, ...extra }),
  );
}

async function seedCompetitionRole(
  t: T,
  userId: Id<"users">,
  competitionId: Id<"competitions">,
  role: Doc<"competitionRoles">["role"],
  extra: { revokedAt?: number } = {},
) {
  await t.run((ctx) =>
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

// An id of the right table whose row no longer exists.
async function deletedId<Table extends "competitions" | "teams">(
  t: T,
  table: Table,
  id: Id<Table>,
) {
  await t.run((ctx) => ctx.db.delete(table, id));
  return id;
}

// One Competition per status the tests need, each with Teams A and B.
async function seed(t: T) {
  const ownerId = await seedUser(t, "user_owner");
  const registration = await seedCompetition(t, ownerId, "registration");
  const draft = await seedCompetition(t, ownerId, "draft");
  return {
    ownerId,
    registration,
    draft,
    teamA: await seedTeam(t, registration, ownerId, "A"),
    teamB: await seedTeam(t, registration, ownerId, "B"),
    draftTeam: await seedTeam(t, draft, ownerId, "Draft A"),
  };
}

function as(t: T, clerkUserId: string) {
  return t.withIdentity({ subject: clerkUserId });
}

describe("require", () => {
  test("createCompetition: an Organizer passes; a Reviewer and a plain User are forbidden", async () => {
    const t = convexTest(schema, modules);
    const { registration } = await seed(t);
    const organizerId = await seedUser(t, "user_organizer");
    await seedSystemRole(t, organizerId, "organizer");
    const reviewerId = await seedUser(t, "user_reviewer");
    await seedCompetitionRole(t, reviewerId, registration, "reviewer");
    await seedUser(t, "user_plain");

    const user = await as(t, "user_organizer").run((ctx) => require(ctx, "createCompetition"));
    expect(user._id).toBe(organizerId);
    for (const clerkUserId of ["user_reviewer", "user_plain"]) {
      expect(
        await refusalCode(as(t, clerkUserId).run((ctx) => require(ctx, "createCompetition"))),
      ).toBe("forbidden");
    }
  });

  test("grantSystemRole: only an Admin passes; a manager is forbidden", async () => {
    const t = convexTest(schema, modules);
    const { registration } = await seed(t);
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    const managerId = await seedUser(t, "user_manager");
    await seedCompetitionRole(t, managerId, registration, "competition_manager");

    const user = await as(t, "user_admin").run((ctx) => require(ctx, "grantSystemRole"));
    expect(user._id).toBe(adminId);
    expect(
      await refusalCode(as(t, "user_manager").run((ctx) => require(ctx, "grantSystemRole"))),
    ).toBe("forbidden");
  });

  test("manageCompetition: the manager passes; a reviewer is forbidden", async () => {
    const t = convexTest(schema, modules);
    const { registration: competitionId } = await seed(t);
    const managerId = await seedUser(t, "user_manager");
    await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
    const reviewerId = await seedUser(t, "user_reviewer");
    await seedCompetitionRole(t, reviewerId, competitionId, "reviewer");

    const user = await as(t, "user_manager").run((ctx) =>
      require(ctx, "manageCompetition", { competitionId }),
    );
    expect(user._id).toBe(managerId);
    expect(
      await refusalCode(
        as(t, "user_reviewer").run((ctx) => require(ctx, "manageCompetition", { competitionId })),
      ),
    ).toBe("forbidden");
  });

  test("review: a Reviewer on Team A passes on B and is forbidden on A", async () => {
    const t = convexTest(schema, modules);
    const { registration, teamA, teamB } = await seed(t);
    const reviewerId = await seedUser(t, "user_reviewer");
    await seedCompetitionRole(t, reviewerId, registration, "reviewer");
    await seedTeamMember(t, reviewerId, teamA, "member");
    const asReviewer = as(t, "user_reviewer");

    const user = await asReviewer.run((ctx) => require(ctx, "review", { teamId: teamB }));
    expect(user._id).toBe(reviewerId);
    expect(
      await refusalCode(asReviewer.run((ctx) => require(ctx, "review", { teamId: teamA }))),
    ).toBe("forbidden");
  });

  test("review: an Admin on Team A passes on A", async () => {
    const t = convexTest(schema, modules);
    const { teamA } = await seed(t);
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    await seedTeamMember(t, adminId, teamA, "captain");

    const user = await as(t, "user_admin").run((ctx) => require(ctx, "review", { teamId: teamA }));
    expect(user._id).toBe(adminId);
  });

  test("viewEvidence: a live member of A passes on A and is forbidden on B", async () => {
    const t = convexTest(schema, modules);
    const { teamA, teamB } = await seed(t);
    const memberId = await seedUser(t, "user_member");
    await seedTeamMember(t, memberId, teamA, "member");
    const asMember = as(t, "user_member");

    const user = await asMember.run((ctx) => require(ctx, "viewEvidence", { teamId: teamA }));
    expect(user._id).toBe(memberId);
    expect(
      await refusalCode(asMember.run((ctx) => require(ctx, "viewEvidence", { teamId: teamB }))),
    ).toBe("forbidden");
  });

  test("viewEvidence: a Spectator with no role is forbidden", async () => {
    const t = convexTest(schema, modules);
    const { teamA } = await seed(t);
    await seedUser(t, "user_spectator");

    expect(
      await refusalCode(
        as(t, "user_spectator").run((ctx) => require(ctx, "viewEvidence", { teamId: teamA })),
      ),
    ).toBe("forbidden");
  });

  test("captainTeam: the Captain of A passes on A; forbidden on B; a member of A and a Competition manager are forbidden on A", async () => {
    const t = convexTest(schema, modules);
    const { registration, teamA, teamB } = await seed(t);
    const captainId = await seedUser(t, "user_captain");
    await seedTeamMember(t, captainId, teamA, "captain");
    const memberId = await seedUser(t, "user_member");
    await seedTeamMember(t, memberId, teamA, "member");
    const managerId = await seedUser(t, "user_manager");
    await seedCompetitionRole(t, managerId, registration, "competition_manager");
    const asCaptain = as(t, "user_captain");

    const user = await asCaptain.run((ctx) => require(ctx, "captainTeam", { teamId: teamA }));
    expect(user._id).toBe(captainId);
    expect(
      await refusalCode(asCaptain.run((ctx) => require(ctx, "captainTeam", { teamId: teamB }))),
    ).toBe("forbidden");
    for (const clerkUserId of ["user_member", "user_manager"]) {
      expect(
        await refusalCode(
          as(t, clerkUserId).run((ctx) => require(ctx, "captainTeam", { teamId: teamA })),
        ),
      ).toBe("forbidden");
    }
  });

  test("captainTeam: an Admin passes on any Team", async () => {
    const t = convexTest(schema, modules);
    const { teamA, teamB } = await seed(t);
    const adminId = await seedUser(t, "user_admin");
    await seedSystemRole(t, adminId, "admin");
    const asAdmin = as(t, "user_admin");

    for (const teamId of [teamA, teamB]) {
      const user = await asAdmin.run((ctx) => require(ctx, "captainTeam", { teamId }));
      expect(user._id).toBe(adminId);
    }
  });

  describe("ended grants grant nothing", () => {
    test("a revoked Organizer is forbidden createCompetition", async () => {
      const t = convexTest(schema, modules);
      const userId = await seedUser(t, "user_former");
      await seedSystemRole(t, userId, "organizer", { revokedAt: 2000 });

      expect(
        await refusalCode(as(t, "user_former").run((ctx) => require(ctx, "createCompetition"))),
      ).toBe("forbidden");
    });

    test("a revoked Admin is forbidden grantSystemRole", async () => {
      const t = convexTest(schema, modules);
      const userId = await seedUser(t, "user_former");
      await seedSystemRole(t, userId, "admin", { revokedAt: 2000 });

      expect(
        await refusalCode(as(t, "user_former").run((ctx) => require(ctx, "grantSystemRole"))),
      ).toBe("forbidden");
    });

    test("a revoked manager is forbidden manageCompetition", async () => {
      const t = convexTest(schema, modules);
      const { registration: competitionId } = await seed(t);
      const userId = await seedUser(t, "user_former");
      await seedCompetitionRole(t, userId, competitionId, "competition_manager", {
        revokedAt: 2000,
      });

      expect(
        await refusalCode(
          as(t, "user_former").run((ctx) => require(ctx, "manageCompetition", { competitionId })),
        ),
      ).toBe("forbidden");
    });

    test("a revoked Reviewer is forbidden review", async () => {
      const t = convexTest(schema, modules);
      const { registration, teamA } = await seed(t);
      const userId = await seedUser(t, "user_former");
      await seedCompetitionRole(t, userId, registration, "reviewer", { revokedAt: 2000 });

      expect(
        await refusalCode(
          as(t, "user_former").run((ctx) => require(ctx, "review", { teamId: teamA })),
        ),
      ).toBe("forbidden");
    });

    test("a member who left A is forbidden viewEvidence on A and is a Spectator", async () => {
      const t = convexTest(schema, modules);
      const { registration: competitionId, teamA } = await seed(t);
      const userId = await seedUser(t, "user_former");
      await seedTeamMember(t, userId, teamA, "member", { leftAt: 2000 });
      const asFormer = as(t, "user_former");

      expect(
        await refusalCode(asFormer.run((ctx) => require(ctx, "viewEvidence", { teamId: teamA }))),
      ).toBe("forbidden");
      expect(await asFormer.query(api.users.viewer, { competitionId })).toMatchObject({
        membership: "spectator",
        grants: { systemRoles: [] },
      });
      expect(await asFormer.query(api.users.viewer, { competitionId })).not.toHaveProperty(
        "teamId",
      );
    });
  });

  describe("draft visibility", () => {
    test("a Spectator and a Reviewer of a draft get notFound for viewDraft and manageCompetition", async () => {
      const t = convexTest(schema, modules);
      const { draft: competitionId } = await seed(t);
      await seedUser(t, "user_spectator");
      const reviewerId = await seedUser(t, "user_reviewer");
      await seedCompetitionRole(t, reviewerId, competitionId, "reviewer");

      for (const clerkUserId of ["user_spectator", "user_reviewer"]) {
        const caller = as(t, clerkUserId);
        expect(
          await refusalCode(caller.run((ctx) => require(ctx, "viewDraft", { competitionId }))),
        ).toBe("notFound");
        expect(
          await refusalCode(
            caller.run((ctx) => require(ctx, "manageCompetition", { competitionId })),
          ),
        ).toBe("notFound");
      }
    });

    test("a Spectator gets notFound for review and viewEvidence on a draft's Team", async () => {
      const t = convexTest(schema, modules);
      const { draftTeam: teamId } = await seed(t);
      await seedUser(t, "user_spectator");
      const caller = as(t, "user_spectator");

      expect(await refusalCode(caller.run((ctx) => require(ctx, "review", { teamId })))).toBe(
        "notFound",
      );
      expect(await refusalCode(caller.run((ctx) => require(ctx, "viewEvidence", { teamId })))).toBe(
        "notFound",
      );
    });

    test("the draft's manager and an Admin pass viewDraft", async () => {
      const t = convexTest(schema, modules);
      const { draft: competitionId } = await seed(t);
      const managerId = await seedUser(t, "user_manager");
      await seedCompetitionRole(t, managerId, competitionId, "competition_manager");
      const adminId = await seedUser(t, "user_admin");
      await seedSystemRole(t, adminId, "admin");

      for (const [clerkUserId, id] of [
        ["user_manager", managerId],
        ["user_admin", adminId],
      ] as const) {
        const user = await as(t, clerkUserId).run((ctx) =>
          require(ctx, "viewDraft", { competitionId }),
        );
        expect(user._id).toBe(id);
      }
    });

    test("a Spectator is forbidden, not notFound, on a registration Competition", async () => {
      const t = convexTest(schema, modules);
      const { registration: competitionId } = await seed(t);
      await seedUser(t, "user_spectator");

      expect(
        await refusalCode(
          as(t, "user_spectator").run((ctx) =>
            require(ctx, "manageCompetition", { competitionId }),
          ),
        ),
      ).toBe("forbidden");
    });

    test("a nonexistent Competition or Team is notFound", async () => {
      const t = convexTest(schema, modules);
      const { ownerId, registration } = await seed(t);
      const competitionId = await deletedId(
        t,
        "competitions",
        await seedCompetition(t, ownerId, "registration"),
      );
      const teamId = await deletedId(t, "teams", await seedTeam(t, registration, ownerId, "Gone"));
      const adminId = await seedUser(t, "user_admin");
      await seedSystemRole(t, adminId, "admin");
      const caller = as(t, "user_admin");

      expect(
        await refusalCode(
          caller.run((ctx) => require(ctx, "manageCompetition", { competitionId })),
        ),
      ).toBe("notFound");
      expect(await refusalCode(caller.run((ctx) => require(ctx, "viewEvidence", { teamId })))).toBe(
        "notFound",
      );
    });
  });

  describe("the session is checked before any permission", () => {
    test("no identity is unauthenticated", async () => {
      const t = convexTest(schema, modules);
      const { draft: competitionId } = await seed(t);

      expect(await refusalCode(t.run((ctx) => require(ctx, "createCompetition")))).toBe(
        "unauthenticated",
      );
      expect(
        await refusalCode(t.run((ctx) => require(ctx, "manageCompetition", { competitionId }))),
      ).toBe("unauthenticated");
    });

    test("a deleted User is userDeleted, even while still holding Admin", async () => {
      const t = convexTest(schema, modules);
      const { draft: competitionId } = await seed(t);
      const userId = await seedUser(t, "user_dead", { deletedAt: 2000 });
      await seedSystemRole(t, userId, "admin");
      const caller = as(t, "user_dead");

      expect(await refusalCode(caller.run((ctx) => require(ctx, "grantSystemRole")))).toBe(
        "userDeleted",
      );
      expect(
        await refusalCode(caller.run((ctx) => require(ctx, "viewDraft", { competitionId }))),
      ).toBe("userDeleted");
    });
  });
});

describe("viewer roles and Membership", () => {
  async function viewerFor(t: T, clerkUserId: string, competitionId?: Id<"competitions">) {
    return as(t, clerkUserId).query(api.users.viewer, competitionId ? { competitionId } : {});
  }

  // The signed-in `user` projection is covered in users.test.ts.
  const user = expect.any(Object);

  test("a User with no live TeamMember row is a Spectator with no teamId", async () => {
    const t = convexTest(schema, modules);
    const { registration: competitionId } = await seed(t);
    await seedUser(t, "user_spectator");

    const grants: Grants = { systemRoles: [] };
    expect(await viewerFor(t, "user_spectator", competitionId)).toEqual({
      session: "signedIn",
      user,
      systemRoles: [],
      grants,
      membership: "spectator",
    });
  });

  test.each([
    ["member", "player"],
    ["captain", "captain"],
  ] as const)("a live %s row is Membership %s with its teamId", async (role, membership) => {
    const t = convexTest(schema, modules);
    const { registration: competitionId, teamA } = await seed(t);
    const userId = await seedUser(t, "user_player");
    await seedTeamMember(t, userId, teamA, role);

    const grants: Grants = { systemRoles: [], teamMember: { teamId: teamA, role } };
    expect(await viewerFor(t, "user_player", competitionId)).toEqual({
      session: "signedIn",
      user,
      systemRoles: [],
      grants,
      membership,
      teamId: teamA,
    });
  });

  test.each(["reviewer", "competition_manager"] as const)(
    "a %s grant is returned as competitionRole",
    async (competitionRole) => {
      const t = convexTest(schema, modules);
      const { registration: competitionId } = await seed(t);
      const userId = await seedUser(t, "user_staff");
      await seedCompetitionRole(t, userId, competitionId, competitionRole);

      const grants: Grants = { systemRoles: [], competitionRole };
      expect(await viewerFor(t, "user_staff", competitionId)).toEqual({
        session: "signedIn",
        user,
        systemRoles: [],
        grants,
        membership: "spectator",
        competitionRole,
      });
    },
  );

  test("another Competition's grants and membership stay out", async () => {
    const t = convexTest(schema, modules);
    const { registration, draft, teamA } = await seed(t);
    const userId = await seedUser(t, "user_player");
    await seedTeamMember(t, userId, teamA, "captain");
    await seedCompetitionRole(t, userId, registration, "reviewer");

    expect(await viewerFor(t, "user_player", draft)).toEqual({
      session: "signedIn",
      user,
      systemRoles: [],
      grants: { systemRoles: [] },
      membership: "spectator",
    });
  });

  test.each(["organizer", "admin"] as const)(
    "an %s sees their SystemRole with and without a competitionId",
    async (role) => {
      const t = convexTest(schema, modules);
      const { registration: competitionId } = await seed(t);
      const userId = await seedUser(t, "user_system");
      await seedSystemRole(t, userId, role);

      const grants: Grants = { systemRoles: [role] };
      expect(await viewerFor(t, "user_system")).toEqual({
        session: "signedIn",
        user,
        systemRoles: [role],
        grants,
      });
      expect(await viewerFor(t, "user_system", competitionId)).toEqual({
        session: "signedIn",
        user,
        systemRoles: [role],
        grants,
        membership: "spectator",
      });
    },
  );

  test("an Admin with no competitionRoles row may still manage the Competition", async () => {
    const t = convexTest(schema, modules);
    const { registration: competitionId } = await seed(t);
    const userId = await seedUser(t, "user_admin");
    await seedSystemRole(t, userId, "admin");

    const view = await viewerFor(t, "user_admin", competitionId);
    if (!("grants" in view)) throw new Error("expected a signed-in viewer");
    expect(view).not.toHaveProperty("competitionRole");
    expect(can(view.grants, "manageCompetition")).toBe(true);
  });
});
