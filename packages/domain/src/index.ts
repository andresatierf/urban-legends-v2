/**
 * Pure domain rules for Urban Legends, imported by the Convex backend and by
 * both apps. See CONTEXT.md for the vocabulary (Competition, Configuration,
 * Tier, Cap, Ledger, ...).
 *
 * The one runtime dependency is @urban-legends/i18n: `notificationText` renders
 * a notification's title and body from its catalogue, so the inbox on both apps
 * and the push text Convex sends go through one function and cannot drift.
 */

export type CompetitionStatus = "draft" | "registration" | "active" | "ended";

const COMPETITION_TRANSITIONS: Record<CompetitionStatus, readonly CompetitionStatus[]> = {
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

export * from "./authority";
export * from "./calendarDays";
export * from "./configuration";
export * from "./entries";
export * from "./ledger";
export * from "./ledgerDays";
export * from "./missions";
export * from "./observability/events";
export * from "./observability/observedCall";
export * from "./observability/postHogFilter";
export * from "./observability/routeView";
export * from "./observability/sampling";
export * from "./observability/sentryFilter";
export * from "./refusals";
export * from "./release";
export * from "./standings";
export * from "./statuses";
export * from "./teams";
export * from "./telemetry";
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
export * from "./session";
export * from "./uploads";
