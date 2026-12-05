import AsyncStorage from "@react-native-async-storage/async-storage";
import type { CompetitionStatus } from "@urban-legends/domain";
import {
  type PresetKey,
  type SeededRow,
  seedSeasonFixture,
  type TestBackend,
  writeAdjustment,
} from "@urban-legends/backend/testing";
import { api } from "@urban-legends/backend/api";
import type { Doc, Id } from "@urban-legends/backend/dataModel";

// Seeds for the shell's screen tests, over the season fixture. Its Users are
// `user_<preset>_<handle>`: `member` and `captain` play, `creator` manages.

/** Seeds `preset`'s season with its Competition at `status`, and returns the Competition's id. */
export async function seedSeason(
  t: TestBackend,
  preset: PresetKey,
  status: CompetitionStatus = "active",
): Promise<Id<"competitions">> {
  const { rows } = await seedSeasonFixture(t, preset);
  const competition = rows.find(
    (row): row is Extract<SeededRow, { table: "competitions" }> => row.table === "competitions",
  );
  if (competition === undefined) throw new Error(`the ${preset} fixture wrote no Competition`);
  const competitionId = competition.id;
  if (status !== "active") await t.run((ctx) => ctx.db.patch(competitionId, { status }));
  return competitionId;
}

type UserFields = { firstName?: string; email?: string; locale?: "en" | "pt"; timezone?: string };

/** A signed-in User with no grants: a Spectator everywhere. */
export function seedUser(t: TestBackend, clerkUserId: string, fields: UserFields = {}): Promise<Id<"users">> {
  return t.run((ctx) => ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1, updatedAt: 1, ...fields }));
}

export function grantReviewer(t: TestBackend, userId: Id<"users">, competitionId: Id<"competitions">) {
  return t.run((ctx) =>
    ctx.db.insert("competitionRoles", { userId, competitionId, role: "reviewer", createdBy: userId, updatedAt: 1 }),
  );
}

export function grantAdmin(t: TestBackend, userId: Id<"users">) {
  return t.run((ctx) => ctx.db.insert("systemRoles", { userId, role: "admin", createdBy: userId, updatedAt: 1 }));
}

/** Puts `competitionId` where the app remembers the last selected Competition. */
export function remember(competitionId: string) {
  return AsyncStorage.setItem("selectedCompetition", competitionId);
}

/** The id of the User signed in to Clerk as `clerkUserId`. */
export async function userIdOf(t: TestBackend, clerkUserId: string): Promise<Id<"users">> {
  const user = await t.run((ctx) =>
    ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
      .unique(),
  );
  if (user === null) throw new Error(`no User ${clerkUserId}`);
  return user._id;
}

type NotificationRow = { competitionId?: Id<"competitions">; event: Doc<"notifications">["event"]; readAt?: number };

/**
 * Writes `rows` to `userId`'s inbox straight into the table, in order, so the
 * last is the newest. Nothing goes through `notify`, so no push is queued.
 */
export function seedNotifications(
  t: TestBackend,
  userId: Id<"users">,
  rows: NotificationRow[],
): Promise<Id<"notifications">[]> {
  return t.run(async (ctx) => {
    const ids: Id<"notifications">[] = [];
    for (const row of rows) ids.push(await ctx.db.insert("notifications", { userId, updatedAt: 1, ...row }));
    return ids;
  });
}

type SeededTeam = {
  name: string;
  joinPolicy: "open" | "closed";
  captainId: Id<"users">;
  memberIds?: Id<"users">[];
};

/** A live Team of `competitionId` with its Captain and members on the roster, in that order. */
export function seedTeam(
  t: TestBackend,
  competitionId: Id<"competitions">,
  { name, joinPolicy, captainId, memberIds = [] }: SeededTeam,
): Promise<Id<"teams">> {
  return t.run(async (ctx) => {
    const teamId = await ctx.db.insert("teams", { competitionId, name, joinPolicy, createdBy: captainId, updatedAt: 1 });
    for (const [index, userId] of [captainId, ...memberIds].entries()) {
      await ctx.db.insert("teamMembers", {
        teamId,
        userId,
        competitionId,
        role: index === 0 ? "captain" : "member",
        joinedAt: 1 + index,
        createdBy: captainId,
        updatedAt: 1,
      });
    }
    return teamId;
  });
}

/** Names the User signed in as `clerkUserId`: fixture Users are otherwise all 'Unnamed user'. */
export async function nameUser(t: TestBackend, clerkUserId: string, firstName: string) {
  const userId = await userIdOf(t, clerkUserId);
  await t.run((ctx) => ctx.db.patch(userId, { firstName }));
}

// JoinRequests go through the real mutations, so each row gets a future
// `expiresAt`: the fixture's own pending rows have expired on the real clock.

/** A pending request by the User signed in as `subject` to join `teamId`. */
export function requestToJoin(
  t: TestBackend,
  subject: string,
  teamId: Id<"teams">,
  message?: string,
): Promise<Id<"joinRequests">> {
  return t.withIdentity({ subject }).mutation(api.joinRequests.request, { teamId, message });
}

/** A pending invite to `userId` from `teamId`, sent by its Captain signed in as `captainSubject`. */
export function inviteUser(
  t: TestBackend,
  captainSubject: string,
  teamId: Id<"teams">,
  userId: Id<"users">,
  message?: string,
): Promise<Id<"joinRequests">> {
  return t.withIdentity({ subject: captainSubject }).mutation(api.joinRequests.invite, { teamId, userId, message });
}

/** Rejects a pending request, as the Team's Captain signed in as `captainSubject`. */
export function rejectRequest(t: TestBackend, captainSubject: string, joinRequestId: Id<"joinRequests">) {
  return t.withIdentity({ subject: captainSubject }).mutation(api.joinRequests.reject, { joinRequestId });
}

type SeededParticipation = {
  userId: Id<"users">;
  /** Fulfilled with this many stored images; absent or 0 leaves it unfulfilled. */
  evidence?: number;
};

type SeededEntry = {
  teamId: Id<"teams">;
  tier?: string;
  occurredAt: number;
  status: "incomplete" | "pending" | "approved" | "rejected" | "deleted";
  description?: string;
  rejectionReason?: string;
  /** The roster, creator first. */
  roster: SeededParticipation[];
};

/**
 * An Entry of `teamId` written straight into the tables, with one Participation
 * per roster member and stored JPEG blobs as its Evidence. Nothing goes through
 * entries.create, so no Cap, window or Notification applies.
 */
export function seedEntry(
  t: TestBackend,
  { teamId, tier = "regular", occurredAt, status, description, rejectionReason, roster }: SeededEntry,
): Promise<Id<"entries">> {
  return t.run(async (ctx) => {
    const team = (await ctx.db.get(teamId))!;
    const createdBy = roster[0]!.userId;
    const entryId = await ctx.db.insert("entries", {
      teamId,
      competitionId: team.competitionId,
      tier,
      occurredAt,
      status,
      ...(description !== undefined && { description }),
      ...(rejectionReason !== undefined && { rejectionReason }),
      createdBy,
      updatedAt: 1,
    });
    for (const { userId, evidence = 0 } of roster) {
      const participationId = await ctx.db.insert("participations", {
        entryId,
        userId,
        teamId,
        competitionId: team.competitionId,
        ...(evidence > 0 && { fulfilledAt: occurredAt }),
        createdBy,
        updatedAt: 1,
      });
      for (let i = 0; i < evidence; i++) {
        await ctx.db.insert("evidence", {
          owner: { kind: "participation", participationId },
          competitionId: team.competitionId,
          kind: "image",
          storageId: await ctx.storage.store(new Blob(["proof"], { type: "image/jpeg" })),
          createdBy: userId,
          updatedAt: 1,
        });
      }
    }
    return entryId;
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
export async function seedFormerMember(t: TestBackend, teamId: Id<"teams">, clerkUserId: string, firstName: string) {
  const userId = await seedUser(t, clerkUserId, { firstName });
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

type SeededMission = {
  title: string;
  description?: string;
  startsAt: number;
  endsAt: number;
  points?: number;
  maxCompletionsPerTeam?: number | null;
  status: "draft" | "open" | "closed";
};

/** A Mission of `competitionId` written straight into the table, by the Competition's creator. */
export function seedMission(
  t: TestBackend,
  competitionId: Id<"competitions">,
  { description = "Show us.", points = 25, maxCompletionsPerTeam = 1, ...fields }: SeededMission,
): Promise<Id<"missions">> {
  return t.run(async (ctx) => {
    const competition = (await ctx.db.get(competitionId))!;
    return ctx.db.insert("missions", {
      competitionId,
      description,
      points,
      maxCompletionsPerTeam,
      ...fields,
      createdBy: competition.createdBy,
      updatedAt: 1,
    });
  });
}

type SeededClaim = {
  missionId: Id<"missions">;
  teamId: Id<"teams">;
  createdBy: Id<"users">;
  status: "pending" | "approved" | "rejected" | "withdrawn";
  note?: string;
  rejectionReason?: string;
  linkedEntryIds?: Id<"entries">[];
  /** This many stored JPEG images of Evidence. */
  evidence?: number;
};

/**
 * A Team MissionClaim written straight into the tables, with stored JPEG blobs
 * as its Evidence. Nothing goes through missionClaims.create, so an approved
 * one writes no Ledger row and no Notification.
 */
export function seedClaim(
  t: TestBackend,
  { missionId, teamId, createdBy, status, note, rejectionReason, linkedEntryIds = [], evidence = 0 }: SeededClaim,
): Promise<Id<"missionClaims">> {
  return t.run(async (ctx) => {
    const mission = (await ctx.db.get(missionId))!;
    const claimId = await ctx.db.insert("missionClaims", {
      missionId,
      teamId,
      competitionId: mission.competitionId,
      initiator: "team",
      status,
      ...(note !== undefined && { note }),
      ...(rejectionReason !== undefined && { rejectionReason }),
      linkedEntryIds,
      ...((status === "approved" || status === "rejected") && { reviewedAt: 2 }),
      createdBy,
      updatedAt: 1,
    });
    for (let i = 0; i < evidence; i++) {
      await ctx.db.insert("evidence", {
        owner: { kind: "missionClaim", missionClaimId: claimId },
        competitionId: mission.competitionId,
        kind: "image",
        storageId: await ctx.storage.store(new Blob(["proof"], { type: "image/jpeg" })),
        createdBy,
        updatedAt: 1,
      });
    }
    return claimId;
  });
}
