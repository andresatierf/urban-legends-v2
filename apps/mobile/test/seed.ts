import AsyncStorage from "@react-native-async-storage/async-storage";
import type { CompetitionStatus } from "@urban-legends/domain";
import {
  type PresetKey,
  type SeededRow,
  seedSeasonFixture,
  type TestBackend,
} from "@urban-legends/backend/testing";
import type { Id } from "@urban-legends/backend/dataModel";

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
