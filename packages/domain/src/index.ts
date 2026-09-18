/**
 * Pure domain rules for Urban Legends. No runtime dependencies: this package
 * is imported by the Convex backend and by both apps. See CONTEXT.md for the
 * vocabulary (Competition, Configuration, Tier, Cap, Ledger, ...).
 */

export type CompetitionStatus = "draft" | "registration" | "active" | "ended";

export const COMPETITION_TRANSITIONS: Record<CompetitionStatus, readonly CompetitionStatus[]> = {
  draft: ["registration"],
  registration: ["active"],
  active: ["ended"],
  ended: [],
};

export function canTransition(from: CompetitionStatus, to: CompetitionStatus): boolean {
  return COMPETITION_TRANSITIONS[from].includes(to);
}
