// The remembered Competition is a per-device choice kept in localStorage
// (docs/layouts/web.md section 5, ADR-0010): written whenever `/c/:competitionId`
// finds its Competition, read by `/` to pick where a signed-in User lands.
//
// Nothing here touches localStorage at module scope: SPA mode prerenders the
// shell at build time, where it does not exist.

export const REMEMBERED_COMPETITION_KEY = "rememberedCompetition";

/** The stored Competition id, or `null` when it is absent or storage throws. */
export function readRememberedCompetition(): string | null {
  try {
    return localStorage.getItem(REMEMBERED_COMPETITION_KEY);
  } catch {
    return null;
  }
}

export function writeRememberedCompetition(competitionId: string): void {
  try {
    localStorage.setItem(REMEMBERED_COMPETITION_KEY, competitionId);
  } catch {
    // Storage unavailable (private mode, blocked): `/` falls back to the landing order.
  }
}
