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

export const REFUSAL_CODES = [
  "unauthenticated",
  "notProvisioned",
  "userDeleted",
  "forbidden",
  "notFound",
  "invalidTimezone",
] as const;

export type RefusalCode = (typeof REFUSAL_CODES)[number];

// Thrown as `ConvexError` data by the backend. A `type` alias, not an
// `interface`, so it satisfies Convex's `Value` constraint without importing
// Convex here. Later codes and per-code params extend this union.
export type Refusal = { code: RefusalCode };

export * from "./authority";

export const DELETED_USER_NAME = "Deleted user";
export const UNNAMED_USER_NAME = "Unnamed user";

// How a User is named wherever one is shown. A deleted User is always the
// placeholder, even before the scrub blanks their fields. Otherwise the trimmed
// `first last`, then the email local part, then the unnamed placeholder.
export function displayName(user: {
  firstName?: string;
  lastName?: string;
  email?: string;
  deletedAt?: number;
}): string {
  if (user.deletedAt !== undefined) return DELETED_USER_NAME;

  const name = [user.firstName?.trim(), user.lastName?.trim()].filter(Boolean).join(" ");
  if (name !== "") return name;

  const local = user.email?.split("@")[0]?.trim();
  return local ? local : UNNAMED_USER_NAME;
}
export * from "./shell";
