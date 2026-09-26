import { can, type CompetitionRole, type Grants, type Membership } from "./authority";
import type { CompetitionStatus } from "./index";

// The app shells' rules over a caller's visible Competitions: which one each
// app opens on, and which sections of one it shows. Pure over rows the backend
// has already filtered for visibility, so a draft here is one the caller may see.

// The fields of a `competitions.listForViewer` row the shell rules read.
export type ShellCompetition = {
  _id: string;
  status: CompetitionStatus;
  registrationOpensAt: number;
  membership: Membership;
  competitionRole?: CompetitionRole;
};

function remembered<Row extends ShellCompetition>(
  rows: readonly Row[],
  rememberedId: string | null | undefined,
): Row | undefined {
  return rememberedId == null ? undefined : rows.find((row) => row._id === rememberedId);
}

// Web opens on the remembered Competition while it is still visible, else the
// first one the caller takes part in, as a TeamMember or through a role.
export function webLandingCompetition<Row extends ShellCompetition>(
  rows: readonly Row[],
  rememberedId: string | null | undefined,
): Row["_id"] | null {
  const row =
    remembered(rows, rememberedId) ??
    rows.find((r) => r.membership !== "spectator" || r.competitionRole !== undefined);
  return row?._id ?? null;
}

// Mobile never opens on a draft. It takes the remembered Competition, else the
// first open one the caller plays in, else the Registration opened most
// recently (the earlier row on a tie).
export function mobileDefaultCompetition<Row extends ShellCompetition>(
  rows: readonly Row[],
  rememberedId: string | null | undefined,
): Row["_id"] | null {
  const kept = remembered(rows, rememberedId);
  if (kept !== undefined && kept.status !== "draft") return kept._id;

  const playing = rows.find(
    (r) => (r.status === "active" || r.status === "registration") && r.membership !== "spectator",
  );
  if (playing !== undefined) return playing._id;

  let latest: Row | undefined;
  for (const r of rows) {
    if (r.status !== "registration") continue;
    if (latest === undefined || r.registrationOpensAt > latest.registrationOpensAt) latest = r;
  }
  return latest?._id ?? null;
}

export const SECTION_KEYS = [
  "overview",
  "standings",
  "teams",
  "missions",
  "entries",
  "review",
  "review/entries",
  "review/claims",
  "manage",
  "manage/configuration",
  "manage/missions",
  "manage/roles",
  "manage/ledger",
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

// Whether a Competition's section shows for `grants`, already scoped to it.
// `status` changes nothing today: an ended Competition keeps every axis, and a
// draft never reaches a caller who could not see it.
export function sectionVisible(
  sectionKey: SectionKey,
  grants: Grants,
  _status: CompetitionStatus,
): boolean {
  switch (sectionKey) {
    case "overview":
    case "standings":
    case "teams":
    case "missions":
      return true;
    case "entries":
      return grants.teamMember !== undefined;
    case "review":
    case "review/entries":
    case "review/claims":
      // Not `can(…, "review")`: that asks about one target Team.
      return grants.systemRoles.includes("admin") || grants.competitionRole !== undefined;
    case "manage":
    case "manage/configuration":
    case "manage/missions":
    case "manage/roles":
    case "manage/ledger":
      return can(grants, "manageCompetition");
    default: {
      const unhandled: never = sectionKey;
      return unhandled;
    }
  }
}
