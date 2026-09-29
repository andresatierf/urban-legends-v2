import type { Doc, Id } from "@urban-legends/backend/dataModel";
import { type CompetitionStatus, JOIN_REQUEST_TTL_MS } from "@urban-legends/domain";
import { type SeededRow, seedSeasonFixture, type TestBackend, writeAdjustment } from "@urban-legends/backend/testing";

// Screen-test seeds over the season fixtures. They mirror the helpers in
// packages/backend/convex/competitions.test.ts, which a test file cannot export.

function only<Row>(rows: Row[], what: string): Row {
  const [row, ...rest] = rows;
  if (row === undefined || rest.length > 0) throw new Error(`expected one ${what}`);
  return row;
}

function fixtureIds(rows: SeededRow[]) {
  return {
    competitionId: only(
      rows.flatMap((r) => (r.table === "competitions" ? [r.id] : [])),
      "competition",
    ),
    teamId: only(
      rows.flatMap((r) => (r.table === "teams" ? [r.id] : [])),
      "team",
    ),
  };
}

/** Both fixtures, active, each with its creator as manager and one Team. */
export async function seedFixtures(t: TestBackend) {
  const s2025 = fixtureIds((await seedSeasonFixture(t, "2025")).rows);
  const s2026 = fixtureIds((await seedSeasonFixture(t, "2026")).rows);
  return {
    c2025: s2025.competitionId,
    c2026: s2026.competitionId,
    team2025: s2025.teamId,
    team2026: s2026.teamId,
  };
}

export function makeDraft(t: TestBackend, competitionId: Id<"competitions">) {
  return setStatus(t, competitionId, "draft");
}

export function setStatus(t: TestBackend, competitionId: Id<"competitions">, status: CompetitionStatus) {
  return t.run((ctx) => ctx.db.patch(competitionId, { status }));
}

/** One pending Entry and one pending MissionClaim for `teamId`, created by its Captain. */
export function seedPendingReviews(t: TestBackend, competitionId: Id<"competitions">, teamId: Id<"teams">) {
  return t.run(async (ctx) => {
    const captain = await ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", "user_2026_captain"))
      .unique();
    const mission = await ctx.db
      .query("missions")
      .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
      .first();
    if (captain === null || mission === null) throw new Error("expected the 2026 fixture");
    await ctx.db.insert("entries", {
      teamId,
      competitionId,
      tier: "regular",
      occurredAt: 1000,
      status: "pending",
      createdBy: captain._id,
      updatedAt: 1000,
    });
    await ctx.db.insert("missionClaims", {
      missionId: mission._id,
      teamId,
      competitionId,
      initiator: "team",
      status: "pending",
      linkedEntryIds: [],
      createdBy: captain._id,
      updatedAt: 1000,
    });
  });
}

/** A User with no TeamMember and no role anywhere, named Sam unless `fields` says otherwise. */
export function seedUser(
  t: TestBackend,
  clerkUserId: string,
  fields: { firstName?: string; lastName?: string; email?: string } = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, firstName: "Sam", ...fields, clerkUpdatedAt: 1000, updatedAt: 1000 }),
  );
}

type SeededTeam = {
  /** Live Members after the Captain, each a new User. */
  memberClerkIds?: string[];
  joinPolicy?: Doc<"teams">["joinPolicy"];
  deletedAt?: number;
};

/**
 * A Team of `competitionId` whose Captain is a new User, `user_<name>_captain`
 * (spaces as underscores) named "<name> Lead", plus a live Member per
 * `memberClerkIds`. A soft-deleted Team's stints end when it was deleted, as
 * deleting one ends them.
 */
export async function seedTeam(
  t: TestBackend,
  competitionId: Id<"competitions">,
  name: string,
  { memberClerkIds = [], joinPolicy = "open", deletedAt }: SeededTeam = {},
) {
  const captainId = await seedUser(t, `user_${name.replaceAll(" ", "_")}_captain`, { firstName: `${name} Lead` });
  const memberIds: Id<"users">[] = [];
  for (const clerkUserId of memberClerkIds) memberIds.push(await seedUser(t, clerkUserId));
  return t.run(async (ctx) => {
    const teamId = await ctx.db.insert("teams", {
      competitionId,
      name,
      joinPolicy,
      ...(deletedAt !== undefined && { deletedAt, deletedBy: captainId }),
      createdBy: captainId,
      updatedAt: 1000,
    });
    for (const [index, userId] of [captainId, ...memberIds].entries()) {
      await ctx.db.insert("teamMembers", {
        teamId,
        userId,
        competitionId,
        role: index === 0 ? "captain" : "member",
        joinedAt: 1000 + index,
        ...(deletedAt !== undefined && { leftAt: deletedAt }),
        createdBy: captainId,
        updatedAt: 1000,
      });
    }
    return teamId;
  });
}

type SeededJoinRequest = Partial<Pick<Doc<"joinRequests">, "initiator" | "status" | "message">>;

/**
 * A JoinRequest between `teamId` and the User signed in as `clerkUserId`,
 * straight into the table, so a test can build a state the mutations refuse
 * to create, such as a pending request on a full Team. It expires a TTL from
 * now, as `open` sets it, but no expiry is scheduled.
 */
export function seedJoinRequest(
  t: TestBackend,
  teamId: Id<"teams">,
  clerkUserId: string,
  { initiator = "user", status = "pending", message }: SeededJoinRequest = {},
) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get(teamId);
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    if (team === null || user === null) throw new Error(`no Team ${teamId} or User ${clerkUserId}`);
    const now = Date.now();
    return ctx.db.insert("joinRequests", {
      teamId,
      userId: user._id,
      competitionId: team.competitionId,
      initiator,
      status,
      ...(message !== undefined && { message }),
      expiresAt: now + JOIN_REQUEST_TTL_MS,
      createdBy: initiator === "user" ? user._id : team.createdBy,
      updatedAt: now,
    });
  });
}

/** `user_admin`, holding the Admin System role. */
export async function seedAdmin(t: TestBackend) {
  const userId = await seedUser(t, "user_admin");
  await t.run((ctx) => ctx.db.insert("systemRoles", { userId, role: "admin", createdBy: userId, updatedAt: 1000 }));
}

/** `user_reviewer`, a Reviewer of `competitionId` and nothing else. */
export async function seedReviewer(t: TestBackend, competitionId: Id<"competitions">) {
  const userId = await seedUser(t, "user_reviewer");
  await t.run((ctx) =>
    ctx.db.insert("competitionRoles", { userId, competitionId, role: "reviewer", createdBy: userId, updatedAt: 1000 }),
  );
}

/** `user_organizer`, holding the Organizer System role. */
export async function seedOrganizer(t: TestBackend) {
  const userId = await seedUser(t, "user_organizer");
  await t.run((ctx) => ctx.db.insert("systemRoles", { userId, role: "organizer", createdBy: userId, updatedAt: 1000 }));
}

export type SeededNotification = Pick<Doc<"notifications">, "competitionId" | "event" | "readAt">;

/**
 * Inbox rows for the User signed in as `clerkUserId`, written oldest first so
 * `_creationTime` follows the array. Straight into the table: `notify` would
 * also queue a real push. Every id an event carries must name a seeded row, or
 * `notificationText` throws for the missing name.
 */
export function seedNotifications(t: TestBackend, clerkUserId: string, rows: SeededNotification[]) {
  return t.run(async (ctx) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    if (user === null) throw new Error(`no User ${clerkUserId}`);
    const ids: Id<"notifications">[] = [];
    for (const row of rows) ids.push(await ctx.db.insert("notifications", { ...row, userId: user._id, updatedAt: 1000 }));
    return ids;
  });
}

/**
 * An Adjustment of `amount` on `teamId`, Team-wide or targeted at `userId`,
 * written through the ledger module so the Standings aggregate moves with it.
 * Its author is the Team's creator.
 */
export function seedAdjustment(t: TestBackend, teamId: Id<"teams">, amount: number, userId?: Id<"users">) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get(teamId);
    if (team === null) throw new Error(`no Team ${teamId}`);
    return writeAdjustment(ctx, {
      competitionId: team.competitionId,
      teamId,
      ...(userId !== undefined && { userId }),
      amount,
      reason: "Seeded adjustment.",
      createdBy: team.createdBy,
    });
  });
}

/** `teamId`'s total summed by hand from its raw ledger rows, independent of the aggregate. */
export function ledgerTotal(t: TestBackend, teamId: Id<"teams">) {
  return t.run(async (ctx) => {
    const team = await ctx.db.get(teamId);
    if (team === null) throw new Error(`no Team ${teamId}`);
    const rows = await ctx.db
      .query("ledger")
      .withIndex("by_competition_and_team", (q) => q.eq("competitionId", team.competitionId).eq("teamId", teamId))
      .collect();
    return rows.reduce((total, row) => total + row.amount, 0);
  });
}

/** A new User who was a Member of `teamId` and has left it: one ended stint. */
export async function seedFormerMember(
  t: TestBackend,
  teamId: Id<"teams">,
  clerkUserId: string,
  fields: { firstName?: string; lastName?: string } = {},
) {
  const userId = await seedUser(t, clerkUserId, fields);
  await t.run(async (ctx) => {
    const team = await ctx.db.get(teamId);
    if (team === null) throw new Error(`no Team ${teamId}`);
    await ctx.db.insert("teamMembers", {
      teamId,
      userId,
      competitionId: team.competitionId,
      role: "member",
      joinedAt: 900,
      leftAt: 950,
      createdBy: team.createdBy,
      updatedAt: 1000,
    });
  });
  return userId;
}
