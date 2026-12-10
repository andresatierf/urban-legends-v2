import {
  type CompetitionRole,
  type CompetitionStatus,
  type Grants,
  type Membership,
  type SectionKey,
  sectionVisible,
  type SystemRole,
} from "@urban-legends/domain";

// Where each section of a Competition lives, and where switching Competition
// lands (docs/layouts/web.md section 5). Pure over paths: ids never cross
// Competitions, so a detail route falls back to its section root.

/** The section's path. A plain `string`, so links to routes not declared yet still typecheck. */
export function sectionHref(competitionId: string, key: SectionKey): string {
  return key === "overview" ? `/c/${competitionId}` : `/c/${competitionId}/${key}`;
}

const TOP_SECTIONS = ["standings", "teams", "missions", "entries"] as const;
const REVIEW_SECTIONS = ["entries", "claims"] as const;
const MANAGE_SECTIONS = ["configuration", "missions", "roles", "ledger"] as const;

function oneOf<T extends string>(options: readonly T[], value: string | undefined): value is T {
  return options.some((option) => option === value);
}

/** The section a path sits in; the Overview for anything outside a Competition's sections. */
export function sectionFromPath(pathname: string): SectionKey {
  const match = /^\/c\/[^/]+(\/.*)?$/.exec(pathname);
  if (match === null) return "overview";

  const [first, second] = (match[1] ?? "").split("/").filter(Boolean);
  if (oneOf(TOP_SECTIONS, first)) return first;
  if (first === "review") return oneOf(REVIEW_SECTIONS, second) ? `review/${second}` : "review";
  if (first === "manage") return oneOf(MANAGE_SECTIONS, second) ? `manage/${second}` : "manage";
  return "overview";
}

/**
 * Where switching to `target` from `pathname` lands: the same section when the
 * caller may see it there, else the target's Overview. Search and hash are dropped.
 */
export function switchTarget(
  pathname: string,
  target: { _id: string; status: CompetitionStatus; grants: Grants },
): string {
  const key = sectionFromPath(pathname);
  return sectionHref(
    target._id,
    sectionVisible(key, target.grants, target.status) ? key : "overview",
  );
}

/** The fields of a `competitions.listForViewer` row that name the caller's grants in it. */
type RowStanding = {
  membership: Membership;
  teamId?: string | undefined;
  competitionRole?: CompetitionRole | undefined;
};

/** The caller's grants in one listed Competition, rebuilt from its row. */
export function rowGrants(row: RowStanding, systemRoles: readonly SystemRole[]): Grants {
  return {
    systemRoles,
    ...(row.teamId !== undefined && {
      teamMember: { teamId: row.teamId, role: row.membership === "captain" ? "captain" : "member" },
    }),
    ...(row.competitionRole !== undefined && { competitionRole: row.competitionRole }),
  };
}
