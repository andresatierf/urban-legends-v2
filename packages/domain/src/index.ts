/**
 * Pure domain rules for Urban Legends, imported by the Convex backend and by
 * both apps. See CONTEXT.md for the vocabulary (Competition, Configuration,
 * Tier, Cap, Ledger, ...).
 *
 * The one runtime dependency is @urban-legends/i18n: `notificationText` renders
 * a notification's title and body from its catalogue, so the inbox on both apps
 * and the push text Convex sends go through one function and cannot drift.
 */

import type { ConfigurationIssue } from "./configuration";
import type { CapBreach } from "./entries";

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

// The one status a Competition may move to next, or null once it has ended.
export function nextLifecycleStep(status: CompetitionStatus): CompetitionStatus | null {
  return COMPETITION_TRANSITIONS[status][0] ?? null;
}

export const REFUSAL_CODES = [
  "unauthenticated",
  "notProvisioned",
  "userDeleted",
  "forbidden",
  "notFound",
  "invalidTimezone",
  "nameTaken",
  "invalidDates",
  "invalidTransition",
  "invalidConfiguration",
  "tierInUse",
  "configurationConflict",
  "timezoneLocked",
  "competitionEnded",
  "registrationClosed",
  "alreadyOnTeam",
  "teamFull",
  "teamClosed",
  "requestPending",
  "requestRejected",
  "requestExpired",
  "requestResolved",
  "captainMustTransfer",
  "invalidName",
  "invalidMessage",
  "invalidAmount",
  "invalidReason",
  "notOnTeam",
  "alreadyReversed",
  "competitionNotActive",
  "occurredOutsideWindow",
  "unknownTier",
  "invalidDescription",
  "invalidUpload",
  "invalidEvidenceCount",
  "capReached",
  "invalidMissionTitle",
  "invalidMissionDescription",
  "invalidMissionPoints",
  "invalidCompletionLimit",
  "invalidMissionWindow",
  "completionLimitReached",
  "claimPending",
  "invalidLinkedEntry",
] as const;

export type RefusalCode = (typeof REFUSAL_CODES)[number];

// The codes a Refusal carries alone, with no payload.
export type BareRefusalCode = Exclude<
  RefusalCode,
  "invalidConfiguration" | "configurationConflict" | "invalidEvidenceCount" | "capReached"
>;

// Thrown as `ConvexError` data by the backend. A `type` alias, not an
// `interface`, so it satisfies Convex's `Value` constraint without importing
// Convex here. A union on `code`: most codes stand alone, `invalidConfiguration`
// carries every `ConfigurationIssue`, `configurationConflict` the version the
// edit lost to, `invalidEvidenceCount` the Configuration's bounds and
// `capReached` the `CapBreach`.
export type Refusal =
  | { code: BareRefusalCode }
  | { code: "invalidConfiguration"; issues: ConfigurationIssue[] }
  | { code: "configurationConflict"; currentVersion: number }
  | { code: "invalidEvidenceCount"; min: number; max: number }
  | ({ code: "capReached" } & CapBreach);

export * from "./authority";
export * from "./configuration";
export * from "./entries";
export * from "./ledger";
export * from "./missions";
export * from "./refusals";
export * from "./standings";
export * from "./teams";
export * from "./timezones";

export const UNNAMED_USER_NAME = "Unnamed user";

// What `displayName` returns for a deleted User. The label is the app's to
// translate, so no English placeholder leaves the domain.
export type DeletedUser = { deleted: true };

type NameFields = {
  firstName?: string | undefined;
  lastName?: string | undefined;
  email?: string | undefined;
};

// How a User is named wherever one is shown. A deleted User is always the
// `DeletedUser` marker, even before the scrub blanks their fields. Otherwise the
// trimmed `first last`, then the email local part, then the unnamed placeholder.
export function displayName(user: NameFields & { deletedAt: number }): DeletedUser;
export function displayName(user: NameFields & { deletedAt?: undefined }): string;
export function displayName(
  user: NameFields & { deletedAt?: number | undefined },
): string | DeletedUser;
export function displayName(
  user: NameFields & { deletedAt?: number | undefined },
): string | DeletedUser {
  if (user.deletedAt !== undefined) return { deleted: true };

  const name = [user.firstName?.trim(), user.lastName?.trim()].filter(Boolean).join(" ");
  if (name !== "") return name;

  const local = user.email?.split("@")[0]?.trim();
  return local ? local : UNNAMED_USER_NAME;
}
export * from "./shell";
export * from "./notifications";
