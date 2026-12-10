import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { pushNotifications } from "./notifications";
import { PRESETS } from "./presets";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

const modules = import.meta.glob("./**/*.*s");

// Opening a Mission notifies, and every push send schedules the component's
// coordinator; timers are faked and never advanced, so no push reaches `fetch`.
const fetchStub = vi.fn(() => Promise.reject(new Error("no network in tests")));

const NOW = 1_700_000_000_000;
const HOUR = 60 * 60 * 1000;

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
      startsAt: NOW - 24 * HOUR,
      endsAt: NOW + 7 * 24 * HOUR,
      registrationOpensAt: NOW - 30 * 24 * HOUR,
      registrationClosesAt: NOW - 25 * HOUR,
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

function seedMission(
  t: TestBackend,
  competitionId: Id<"competitions">,
  createdBy: Id<"users">,
  fields: Partial<Doc<"missions">> = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("missions", {
      competitionId,
      title: "Sunrise",
      description: "Photograph the sunrise from a rooftop.",
      startsAt: NOW,
      endsAt: NOW + 24 * HOUR,
      points: 50,
      maxCompletionsPerTeam: 1,
      status: "open",
      createdBy,
      updatedAt: 1000,
      ...fields,
    }),
  );
}

function seedClaim(
  t: TestBackend,
  missionId: Id<"missions">,
  teamId: Id<"teams">,
  createdBy: Id<"users">,
  status: Doc<"missionClaims">["status"],
) {
  return t.run(async (ctx) => {
    const mission = await ctx.db.get("missions", missionId);
    return ctx.db.insert("missionClaims", {
      missionId,
      teamId,
      competitionId: mission!.competitionId,
      initiator: "team",
      status,
      linkedEntryIds: [],
      createdBy,
      updatedAt: 1000,
    });
  });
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

function missionRow(t: TestBackend, missionId: Id<"missions">) {
  return t.run((ctx) => ctx.db.get("missions", missionId));
}

function notifications(t: TestBackend) {
  return t.run((ctx) => ctx.db.query("notifications").collect());
}

// A Competition run by the manager Mia, with the Team Night Owls (Ana, its
// Captain, and Bia, plus Lea who left) and Early Birds (Dan). Rex reviews; Eva
// holds nothing in it. Gus was on a soft-deleted Team.
async function seedWorld(t: TestBackend, status: Doc<"competitions">["status"] = "active") {
  const ownerId = await seedUser(t, "user_owner");
  const competitionId = await seedCompetition(t, ownerId, status);
  const miaId = await seedUser(t, "user_mia");
  await seedCompetitionRole(t, miaId, competitionId, "competition_manager");
  const rexId = await seedUser(t, "user_rex");
  await seedCompetitionRole(t, rexId, competitionId, "reviewer");
  const teamId = await seedTeam(t, competitionId, ownerId, "Night Owls");
  const anaId = await seedUser(t, "user_ana");
  const biaId = await seedUser(t, "user_bia");
  const leaId = await seedUser(t, "user_lea");
  await seedTeamMember(t, anaId, teamId, { role: "captain" });
  await seedTeamMember(t, biaId, teamId);
  await seedTeamMember(t, leaId, teamId, { leftAt: 2000 });
  const otherTeamId = await seedTeam(t, competitionId, ownerId, "Early Birds");
  const danId = await seedUser(t, "user_dan");
  await seedTeamMember(t, danId, otherTeamId);
  const deletedTeamId = await seedTeam(t, competitionId, ownerId, "Gone", { deletedAt: 3000 });
  const gusId = await seedUser(t, "user_gus");
  await seedTeamMember(t, gusId, deletedTeamId);
  const evaId = await seedUser(t, "user_eva");
  return {
    ownerId,
    competitionId,
    miaId,
    rexId,
    teamId,
    otherTeamId,
    anaId,
    biaId,
    leaId,
    danId,
    gusId,
    evaId,
  };
}

const VALID = {
  title: "Sunrise",
  description: "Photograph the sunrise from a rooftop.",
  startsAt: NOW,
  endsAt: NOW + 24 * HOUR,
  points: 50,
  maxCompletionsPerTeam: 1 as number | null,
};

function create(
  t: TestBackend,
  clerkUserId: string,
  competitionId: Id<"competitions">,
  fields: Partial<typeof VALID> = {},
) {
  return as(t, clerkUserId).mutation(api.missions.create, { competitionId, ...VALID, ...fields });
}

describe("create", () => {
  test("a manager creates a draft Mission with the trimmed fields", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t);

    const missionId = await create(t, "user_mia", competitionId, {
      title: "  Sunrise  ",
      description: " Photograph it. ",
      maxCompletionsPerTeam: null,
    });

    expect(await missionRow(t, missionId)).toMatchObject({
      competitionId,
      title: "Sunrise",
      description: "Photograph it.",
      startsAt: NOW,
      endsAt: NOW + 24 * HOUR,
      points: 50,
      maxCompletionsPerTeam: null,
      status: "draft",
      createdBy: miaId,
    });
  });

  test.each([
    ["an empty title", { title: "   " }, "invalidMissionTitle"],
    ["an 81-character title", { title: "x".repeat(81) }, "invalidMissionTitle"],
    ["an empty criterion", { description: "" }, "invalidMissionDescription"],
    ["a 2001-character criterion", { description: "x".repeat(2001) }, "invalidMissionDescription"],
    ["a start equal to its end", { startsAt: NOW, endsAt: NOW }, "invalidMissionWindow"],
    ["a start after its end", { startsAt: NOW + HOUR, endsAt: NOW }, "invalidMissionWindow"],
    ["zero points", { points: 0 }, "invalidMissionPoints"],
    ["negative points", { points: -5 }, "invalidMissionPoints"],
    ["fractional points", { points: 2.5 }, "invalidMissionPoints"],
    ["1001 points", { points: 1001 }, "invalidMissionPoints"],
    ["a limit of zero", { maxCompletionsPerTeam: 0 }, "invalidCompletionLimit"],
    ["a fractional limit", { maxCompletionsPerTeam: 1.5 }, "invalidCompletionLimit"],
  ])("refuses %s", async (_, fields, code) => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    expect(await refusalOf(create(t, "user_mia", competitionId, fields))).toEqual({ code });
    expect(await t.run((ctx) => ctx.db.query("missions").collect())).toEqual([]);
  });

  test.each(["draft", "registration", "active"] as const)(
    "is allowed while the Competition is %s",
    async (status) => {
      const t = testConvex(modules);
      const { competitionId } = await seedWorld(t, status);

      await expect(create(t, "user_mia", competitionId)).resolves.toBeDefined();
    },
  );

  test("refuses in the order Authority, notFound, competitionEnded, then the fields", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t, "ended");

    expect(await refusalOf(t.mutation(api.missions.create, { competitionId, ...VALID }))).toEqual({
      code: "unauthenticated",
    });
    expect(await refusalOf(create(t, "user_ana", competitionId, { title: "" }))).toEqual({
      code: "forbidden",
    });
    expect(await refusalOf(create(t, "user_rex", competitionId, { title: "" }))).toEqual({
      code: "forbidden",
    });
    expect(await refusalOf(create(t, "user_mia", competitionId, { title: "" }))).toEqual({
      code: "competitionEnded",
    });
  });

  test("a draft Competition is notFound to a non-manager", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t, "draft");

    expect(await refusalOf(create(t, "user_ana", competitionId))).toEqual({ code: "notFound" });
  });
});

describe("update", () => {
  test("edits every field, keeping those left out", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, { status: "open" });

    await as(t, "user_mia").mutation(api.missions.update, {
      missionId,
      title: " Sunset ",
      endsAt: NOW + 48 * HOUR,
      points: 80,
      maxCompletionsPerTeam: null,
    });

    expect(await missionRow(t, missionId)).toMatchObject({
      title: "Sunset",
      description: "Photograph the sunrise from a rooftop.",
      startsAt: NOW,
      endsAt: NOW + 48 * HOUR,
      points: 80,
      maxCompletionsPerTeam: null,
      status: "open",
    });
  });

  test("checks the merged fields, so a start moved past the stored end is refused", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId);

    expect(
      await refusalOf(
        as(t, "user_mia").mutation(api.missions.update, { missionId, startsAt: NOW + 48 * HOUR }),
      ),
    ).toEqual({ code: "invalidMissionWindow" });
    expect(
      await refusalOf(as(t, "user_mia").mutation(api.missions.update, { missionId, points: 0 })),
    ).toEqual({ code: "invalidMissionPoints" });
  });

  test("allows a limit below a Team's approved count", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, teamId, anaId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, { maxCompletionsPerTeam: 3 });
    await seedClaim(t, missionId, teamId, anaId, "approved");
    await seedClaim(t, missionId, teamId, anaId, "approved");

    await as(t, "user_mia").mutation(api.missions.update, { missionId, maxCompletionsPerTeam: 1 });

    expect((await missionRow(t, missionId))?.maxCompletionsPerTeam).toBe(1);
  });

  test("refuses in the order Authority, notFound, competitionEnded", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t, "ended");
    const missionId = await seedMission(t, competitionId, miaId);
    await t.run((ctx) => ctx.db.delete("missions", missionId));
    const liveId = await seedMission(t, competitionId, miaId);

    expect(
      await refusalOf(t.mutation(api.missions.update, { missionId: liveId, points: 0 })),
    ).toEqual({
      code: "unauthenticated",
    });
    expect(
      await refusalOf(as(t, "user_mia").mutation(api.missions.update, { missionId, points: 0 })),
    ).toEqual({
      code: "notFound",
    });
    expect(
      await refusalOf(
        as(t, "user_ana").mutation(api.missions.update, { missionId: liveId, points: 0 }),
      ),
    ).toEqual({ code: "forbidden" });
    expect(
      await refusalOf(
        as(t, "user_mia").mutation(api.missions.update, { missionId: liveId, points: 0 }),
      ),
    ).toEqual({ code: "competitionEnded" });
  });
});

describe("remove", () => {
  test("deletes a draft", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, { status: "draft" });

    await as(t, "user_mia").mutation(api.missions.remove, { missionId });

    expect(await missionRow(t, missionId)).toBeNull();
  });

  test.each(["open", "closed"] as const)(
    "refuses an %s Mission with invalidTransition",
    async (status) => {
      const t = testConvex(modules);
      const { competitionId, miaId } = await seedWorld(t);
      const missionId = await seedMission(t, competitionId, miaId, { status });

      expect(
        await refusalOf(as(t, "user_mia").mutation(api.missions.remove, { missionId })),
      ).toEqual({
        code: "invalidTransition",
      });
      expect(await missionRow(t, missionId)).not.toBeNull();
    },
  );

  test("refuses a non-manager, and any manager once the Competition ended", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t, "ended");
    const missionId = await seedMission(t, competitionId, miaId, { status: "draft" });

    expect(await refusalOf(as(t, "user_ana").mutation(api.missions.remove, { missionId }))).toEqual(
      {
        code: "forbidden",
      },
    );
    expect(await refusalOf(as(t, "user_mia").mutation(api.missions.remove, { missionId }))).toEqual(
      {
        code: "competitionEnded",
      },
    );
  });
});

describe("status steps", () => {
  const STEPS = [
    ["open", "draft", "open"],
    ["close", "open", "closed"],
    ["reopen", "closed", "open"],
  ] as const;

  test.each(STEPS)("%s moves a Mission from %s to %s", async (step, from, to) => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, { status: from });

    await as(t, "user_mia").mutation(api.missions[step], { missionId, from });

    expect((await missionRow(t, missionId))?.status).toBe(to);
  });

  test.each(STEPS)("%s refuses a stale from with invalidTransition", async (step, from) => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t);
    for (const stored of ["draft", "open", "closed"] as const) {
      if (stored === from) continue;
      const missionId = await seedMission(t, competitionId, miaId, { status: stored });

      // The caller saw `from`, but the Mission has moved on.
      expect(
        await refusalOf(as(t, "user_mia").mutation(api.missions[step], { missionId, from })),
      ).toEqual({
        code: "invalidTransition",
      });
      // Naming the stored status is no way round: it is not this step's source.
      expect(
        await refusalOf(
          as(t, "user_mia").mutation(api.missions[step], { missionId, from: stored }),
        ),
      ).toEqual({ code: "invalidTransition" });
      expect((await missionRow(t, missionId))?.status).toBe(stored);
    }
  });

  test.each(["draft", "registration", "active"] as const)(
    "open is allowed while the Competition is %s",
    async (status) => {
      const t = testConvex(modules);
      const { competitionId, miaId } = await seedWorld(t, status);
      const missionId = await seedMission(t, competitionId, miaId, { status: "draft" });

      await as(t, "user_mia").mutation(api.missions.open, { missionId, from: "draft" });

      expect((await missionRow(t, missionId))?.status).toBe("open");
    },
  );

  test.each(STEPS)(
    "%s refuses in the order Authority, notFound, competitionEnded",
    async (step, from) => {
      const t = testConvex(modules);
      const { competitionId, miaId } = await seedWorld(t, "ended");
      const goneId = await seedMission(t, competitionId, miaId, { status: from });
      await t.run((ctx) => ctx.db.delete("missions", goneId));
      const missionId = await seedMission(t, competitionId, miaId, { status: from });

      expect(await refusalOf(t.mutation(api.missions[step], { missionId, from }))).toEqual({
        code: "unauthenticated",
      });
      expect(
        await refusalOf(
          as(t, "user_mia").mutation(api.missions[step], { missionId: goneId, from }),
        ),
      ).toEqual({
        code: "notFound",
      });
      expect(
        await refusalOf(as(t, "user_rex").mutation(api.missions[step], { missionId, from })),
      ).toEqual({
        code: "forbidden",
      });
      expect(
        await refusalOf(as(t, "user_mia").mutation(api.missions[step], { missionId, from })),
      ).toEqual({
        code: "competitionEnded",
      });
    },
  );
});

describe("missionOpened", () => {
  test("opening a draft notifies every live TeamMember of the Competition but the manager", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, anaId, biaId, danId } = await seedWorld(t);
    // A manager who also plays hears nothing of their own act.
    const teamId = await seedTeam(t, competitionId, miaId, "Managers");
    await seedTeamMember(t, miaId, teamId);
    const missionId = await seedMission(t, competitionId, miaId, { status: "draft" });

    await as(t, "user_mia").mutation(api.missions.open, { missionId, from: "draft" });

    const rows = await notifications(t);
    expect(rows.map((row) => row.userId).sort()).toEqual([anaId, biaId, danId].sort());
    for (const row of rows) {
      expect(row).toMatchObject({
        event: { kind: "missionOpened", missionId },
        competitionId,
        actorId: miaId,
      });
    }
  });

  test("queues a push for a Player with a recorded token", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, biaId } = await seedWorld(t);
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, { userId: biaId, pushToken: "ExponentPushToken[bia]" }),
    );
    const missionId = await seedMission(t, competitionId, miaId, { status: "draft" });

    await as(t, "user_mia").mutation(api.missions.open, { missionId, from: "draft" });

    const pushes = await t.run((ctx) =>
      pushNotifications.getNotificationsForUser(ctx, { userId: biaId }),
    );
    expect(pushes).toHaveLength(1);
  });

  test("closing and reopening are silent", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, biaId } = await seedWorld(t);
    await t.run((ctx) =>
      pushNotifications.recordToken(ctx, { userId: biaId, pushToken: "ExponentPushToken[bia]" }),
    );
    const missionId = await seedMission(t, competitionId, miaId, { status: "open" });

    await as(t, "user_mia").mutation(api.missions.close, { missionId, from: "open" });
    await as(t, "user_mia").mutation(api.missions.reopen, { missionId, from: "closed" });

    expect(await notifications(t)).toEqual([]);
    const pushes = await t.run((ctx) =>
      pushNotifications.getNotificationsForUser(ctx, { userId: biaId }),
    );
    expect(pushes).toEqual([]);
  });
});

// One Mission in each status and order: two open (the later-ending first in
// insertion), two closed (the earlier-ending first), and a draft.
async function seedMissions(
  t: TestBackend,
  competitionId: Id<"competitions">,
  createdBy: Id<"users">,
) {
  const day = 24 * HOUR;
  return {
    openLate: await seedMission(t, competitionId, createdBy, {
      title: "Open late",
      status: "open",
      endsAt: NOW + 3 * day,
    }),
    openSoon: await seedMission(t, competitionId, createdBy, {
      title: "Open soon",
      status: "open",
      endsAt: NOW + day,
    }),
    closedEarly: await seedMission(t, competitionId, createdBy, {
      title: "Closed early",
      status: "closed",
      endsAt: NOW + day,
    }),
    closedLate: await seedMission(t, competitionId, createdBy, {
      title: "Closed late",
      status: "closed",
      endsAt: NOW + 2 * day,
    }),
    draft: await seedMission(t, competitionId, createdBy, {
      title: "Draft",
      status: "draft",
      endsAt: NOW + day,
    }),
  };
}

describe("list", () => {
  const ORDER = ["Open soon", "Open late", "Closed late", "Closed early"];

  test.each([
    ["signed out", undefined],
    ["a Player", "user_ana"],
    ["a manager", "user_mia"],
  ])(
    "lists open Missions ending soonest first, then closed ending latest first, never drafts, to %s",
    async (_, viewer) => {
      const t = testConvex(modules);
      const { competitionId, miaId } = await seedWorld(t);
      await seedMissions(t, competitionId, miaId);

      const client = viewer === undefined ? t : as(t, viewer);
      const rows = await client.query(api.missions.list, { competitionId });

      expect(rows.map((row) => row.title)).toEqual(ORDER);
    },
  );

  test("each row carries its fields and the count of Teams that completed it", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, teamId, otherTeamId, anaId, danId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, { maxCompletionsPerTeam: null });
    // Two approvals by one Team count it once; pending and rejected count nothing.
    await seedClaim(t, missionId, teamId, anaId, "approved");
    await seedClaim(t, missionId, teamId, anaId, "approved");
    await seedClaim(t, missionId, otherTeamId, danId, "pending");
    await seedClaim(t, missionId, otherTeamId, danId, "rejected");

    const [row] = await t.query(api.missions.list, { competitionId });

    expect(row).toEqual({
      missionId,
      title: "Sunrise",
      points: 50,
      startsAt: NOW,
      endsAt: NOW + 24 * HOUR,
      status: "open",
      teamsCompleted: 1,
    });
  });

  test("gives a Player their Team's claim state, and nobody else one", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, teamId, anaId } = await seedWorld(t);
    const completed = await seedMission(t, competitionId, miaId, {
      title: "Completed",
      endsAt: NOW + HOUR,
    });
    await seedClaim(t, completed, teamId, anaId, "approved");
    const pending = await seedMission(t, competitionId, miaId, {
      title: "Pending",
      endsAt: NOW + 2 * HOUR,
    });
    await seedClaim(t, pending, teamId, anaId, "pending");
    const repeatable = await seedMission(t, competitionId, miaId, {
      title: "Repeatable",
      endsAt: NOW + 3 * HOUR,
      maxCompletionsPerTeam: 3,
    });
    await seedClaim(t, repeatable, teamId, anaId, "approved");
    await seedMission(t, competitionId, miaId, {
      title: "Unlimited",
      endsAt: NOW + 4 * HOUR,
      maxCompletionsPerTeam: null,
    });

    const rows = await as(t, "user_bia").query(api.missions.list, { competitionId });
    expect(rows.map((row) => [row.title, row.claimState])).toEqual([
      ["Completed", { kind: "completed" }],
      ["Pending", { kind: "pending" }],
      ["Repeatable", { kind: "claimable", completionsLeft: 2 }],
      ["Unlimited", { kind: "claimable", completionsLeft: null }],
    ]);

    // Dan's Team has claimed nothing, and a single-completion Mission counts
    // nothing; Eva and the manager play on no Team, and Gus's Team was deleted.
    expect(
      (await as(t, "user_dan").query(api.missions.list, { competitionId }))[0]?.claimState,
    ).toEqual({
      kind: "claimable",
      completionsLeft: null,
    });
    for (const viewer of ["user_eva", "user_mia", "user_gus"]) {
      for (const row of await as(t, viewer).query(api.missions.list, { competitionId })) {
        expect(row).not.toHaveProperty("claimState");
      }
    }
  });

  test("a draft Competition's Missions are notFound unless the viewer may see the draft", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t, "draft");
    await seedMission(t, competitionId, miaId, { status: "open" });

    expect(await refusalOf(t.query(api.missions.list, { competitionId }))).toEqual({
      code: "notFound",
    });
    expect(await refusalOf(as(t, "user_ana").query(api.missions.list, { competitionId }))).toEqual({
      code: "notFound",
    });
    expect(await as(t, "user_mia").query(api.missions.list, { competitionId })).toHaveLength(1);
  });
});

describe("get", () => {
  test("returns the Mission with its Competition's timezone and Teams completed", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, otherTeamId, danId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, { status: "closed" });
    await seedClaim(t, missionId, otherTeamId, danId, "approved");

    const mission = await t.query(api.missions.get, { missionId });

    expect(mission).toMatchObject({
      missionId,
      competitionId,
      timezone: PRESETS["2026"].config.timezone,
      title: "Sunrise",
      description: "Photograph the sunrise from a rooftop.",
      startsAt: NOW,
      endsAt: NOW + 24 * HOUR,
      points: 50,
      maxCompletionsPerTeam: 1,
      status: "closed",
      teamsCompleted: 1,
      canClaim: false,
      claimBlockedBy: "notOnTeam",
      canRecord: false,
    });
    expect(mission).not.toHaveProperty("team");
  });

  test("a draft is notFound to everyone but a manager", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, { status: "draft" });

    expect(await refusalOf(t.query(api.missions.get, { missionId }))).toEqual({ code: "notFound" });
    for (const viewer of ["user_ana", "user_rex"]) {
      expect(await refusalOf(as(t, viewer).query(api.missions.get, { missionId }))).toEqual({
        code: "notFound",
      });
    }
    expect((await as(t, "user_mia").query(api.missions.get, { missionId })).status).toBe("draft");
  });

  test("gives a Player their Team's claims, oldest first, and claim state", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, teamId, otherTeamId, anaId, biaId, danId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, { maxCompletionsPerTeam: 2 });
    const approvedId = await seedClaim(t, missionId, teamId, anaId, "approved");
    const pendingId = await seedClaim(t, missionId, teamId, biaId, "pending");
    await seedClaim(t, missionId, otherTeamId, danId, "approved");

    const mission = await as(t, "user_bia").query(api.missions.get, { missionId });

    expect(mission.team).toEqual({
      teamId,
      claimState: { kind: "pending" },
      claims: [
        {
          claimId: approvedId,
          status: "approved",
          initiator: "team",
          createdAt: expect.any(Number),
        },
        { claimId: pendingId, status: "pending", initiator: "team", createdAt: expect.any(Number) },
      ],
    });
    expect(mission).toMatchObject({ canClaim: false, claimBlockedBy: "claimPending" });
  });

  test("blocks with the refusal Claim would give: a pending claim before a used-up limit", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, teamId, anaId, biaId } = await seedWorld(t);
    const missionId = await seedMission(t, competitionId, miaId, { maxCompletionsPerTeam: 1 });
    await seedClaim(t, missionId, teamId, anaId, "approved");
    await seedClaim(t, missionId, teamId, biaId, "pending");

    const mission = await as(t, "user_bia").query(api.missions.get, { missionId });
    const refusal = await refusalOf(
      as(t, "user_bia").mutation(api.missionClaims.create, {
        missionId,
        linkedEntryIds: [],
        storageIds: [],
      }),
    );

    expect(mission.team?.claimState).toEqual({ kind: "completed" });
    expect(refusal).toEqual({ code: "claimPending" });
    expect(mission).toMatchObject({ canClaim: false, claimBlockedBy: "claimPending" });
  });

  test.each([
    ["an open Mission in an active Competition", "open", "active", null],
    ["a used-up limit", "open", "active", "completionLimitReached"],
    ["a closed Mission", "closed", "active", "invalidTransition"],
    ["a Competition in registration", "open", "registration", "competitionNotActive"],
    ["an ended Competition", "open", "ended", "competitionEnded"],
  ] as const)(
    "says whether a Player may claim: %s",
    async (_, missionStatus, competitionStatus, reason) => {
      const t = testConvex(modules);
      const { competitionId, miaId, teamId, anaId } = await seedWorld(t, competitionStatus);
      const missionId = await seedMission(t, competitionId, miaId, { status: missionStatus });
      if (reason === "completionLimitReached")
        await seedClaim(t, missionId, teamId, anaId, "approved");

      const mission = await as(t, "user_bia").query(api.missions.get, { missionId });

      if (reason === null) {
        expect(mission.canClaim).toBe(true);
        expect(mission).not.toHaveProperty("claimBlockedBy");
      } else {
        expect(mission).toMatchObject({ canClaim: false, claimBlockedBy: reason });
      }
    },
  );

  test("lets a Reviewer record a completion on a published Mission while the Competition is active", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t);
    const open = await seedMission(t, competitionId, miaId, { status: "open" });
    const closed = await seedMission(t, competitionId, miaId, { status: "closed" });
    const draft = await seedMission(t, competitionId, miaId, { status: "draft" });

    expect((await as(t, "user_rex").query(api.missions.get, { missionId: open })).canRecord).toBe(
      true,
    );
    expect((await as(t, "user_rex").query(api.missions.get, { missionId: closed })).canRecord).toBe(
      true,
    );
    expect((await as(t, "user_mia").query(api.missions.get, { missionId: draft })).canRecord).toBe(
      false,
    );
    expect((await as(t, "user_ana").query(api.missions.get, { missionId: open })).canRecord).toBe(
      false,
    );
  });

  test("no one records once the Competition has ended", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId } = await seedWorld(t, "ended");
    const missionId = await seedMission(t, competitionId, miaId);

    expect((await as(t, "user_rex").query(api.missions.get, { missionId })).canRecord).toBe(false);
  });
});

describe("listForManage", () => {
  test("groups every Mission by status, each with its pending-claim count", async () => {
    const t = testConvex(modules);
    const { competitionId, miaId, teamId, otherTeamId, anaId, danId } = await seedWorld(t, "ended");
    const ids = await seedMissions(t, competitionId, miaId);
    await seedClaim(t, ids.closedLate, teamId, anaId, "pending");
    await seedClaim(t, ids.closedLate, otherTeamId, danId, "pending");
    await seedClaim(t, ids.closedLate, otherTeamId, danId, "approved");

    // Read-only once ended, but still readable.
    const groups = await as(t, "user_mia").query(api.missions.listForManage, { competitionId });

    const titles = (rows: { title: string }[]) => rows.map((row) => row.title);
    expect(titles(groups.draft)).toEqual(["Draft"]);
    expect(titles(groups.open)).toEqual(["Open soon", "Open late"]);
    expect(titles(groups.closed)).toEqual(["Closed late", "Closed early"]);
    expect(groups.closed.map((row) => row.pendingClaims)).toEqual([2, 0]);
    expect(groups.draft[0]).toMatchObject({
      missionId: ids.draft,
      description: "Photograph the sunrise from a rooftop.",
      points: 50,
      maxCompletionsPerTeam: 1,
      status: "draft",
      pendingClaims: 0,
    });
  });

  test("needs manageCompetition", async () => {
    const t = testConvex(modules);
    const { competitionId } = await seedWorld(t);

    expect(await refusalOf(t.query(api.missions.listForManage, { competitionId }))).toEqual({
      code: "unauthenticated",
    });
    for (const viewer of ["user_ana", "user_rex"]) {
      expect(
        await refusalOf(as(t, viewer).query(api.missions.listForManage, { competitionId })),
      ).toEqual({
        code: "forbidden",
      });
    }
  });
});
