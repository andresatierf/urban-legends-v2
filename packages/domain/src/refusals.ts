import { getLocale, type Locale, m } from "@urban-legends/i18n";
import type { ConfigurationIssue } from "./configuration";
import { type CapBreach, capReachedText, ENTRY_DESCRIPTION_MAX } from "./entries";
import { CLAIM_EVIDENCE_MAX, type ClaimBlock } from "./missions";
import type { DeletedUser } from "./index";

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

// Why a call was refused, for telemetry: `auth` when it is about who the caller is or what they may
// see, `domain` when a rule of the Competition said no.
export type RefusalKind = "auth" | "domain";

// Written out code by code, so a new code fails the typecheck until its kind is decided.
const REFUSAL_KINDS: Record<RefusalCode, RefusalKind> = {
  unauthenticated: "auth",
  notProvisioned: "auth",
  userDeleted: "auth",
  forbidden: "auth",
  notFound: "auth",
  invalidTimezone: "domain",
  nameTaken: "domain",
  invalidDates: "domain",
  invalidTransition: "domain",
  invalidConfiguration: "domain",
  tierInUse: "domain",
  configurationConflict: "domain",
  timezoneLocked: "domain",
  competitionEnded: "domain",
  registrationClosed: "domain",
  alreadyOnTeam: "domain",
  teamFull: "domain",
  teamClosed: "domain",
  requestPending: "domain",
  requestRejected: "domain",
  requestExpired: "domain",
  requestResolved: "domain",
  captainMustTransfer: "domain",
  invalidName: "domain",
  invalidMessage: "domain",
  invalidAmount: "domain",
  invalidReason: "domain",
  notOnTeam: "domain",
  alreadyReversed: "domain",
  competitionNotActive: "domain",
  occurredOutsideWindow: "domain",
  unknownTier: "domain",
  invalidDescription: "domain",
  invalidUpload: "domain",
  invalidEvidenceCount: "domain",
  capReached: "domain",
  invalidMissionTitle: "domain",
  invalidMissionDescription: "domain",
  invalidMissionPoints: "domain",
  invalidCompletionLimit: "domain",
  invalidMissionWindow: "domain",
  completionLimitReached: "domain",
  claimPending: "domain",
  invalidLinkedEntry: "domain",
};

export function refusalKind(code: RefusalCode): RefusalKind {
  return REFUSAL_KINDS[code];
}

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

// A backend Refusal as the apps word it. Rendered in `locale`, by default the
// one the app has set.

// Matched on shape rather than `instanceof ConvexError`, which fails whenever the
// error comes from a different copy of `convex` than the caller imports.
export function refusalCode(error: unknown): RefusalCode | undefined {
  if (typeof error !== "object" || error === null || !("data" in error)) return undefined;
  const { data } = error;
  if (typeof data !== "object" || data === null || !("code" in data)) return undefined;
  const { code } = data;
  return REFUSAL_CODES.find((known) => known === code);
}

/** The message for a backend refusal, or a generic one for any other failure. */
export function refusalMessage(error: unknown, locale: Locale = getLocale()): string {
  const code = refusalCode(error);
  return code === undefined
    ? m["error.unknown"]({}, { locale })
    : m[`error.${code}`]({}, { locale });
}

function refusalData(error: unknown): Record<string, unknown> {
  return (error as { data: Record<string, unknown> }).data;
}

/**
 * An Entry write's refusal as a sentence. `capReached` names the Cap, the day or
 * week and, for a per-person Cap, the member `memberName` resolves from its
 * `userId`; it falls back to the bare message when that name is unknown.
 * `invalidEvidenceCount` gives the range it asks for. `invalidTransition` means
 * the Entry was reviewed, deleted or otherwise moved on since it was loaded (the
 * generic message speaks of Competition phases). Anything else is
 * `refusalMessage`'s.
 */
export function entryRefusalText(
  error: unknown,
  {
    timeZone,
    memberName,
    locale = getLocale(),
  }: {
    timeZone: string;
    memberName: (userId: string) => string | DeletedUser | undefined;
    locale?: Locale;
  },
): string {
  const code = refusalCode(error);
  if (code === "invalidTransition") return m["entry.changedMeanwhile"]({}, { locale });
  if (code === "capReached") {
    const breach = refusalData(error) as unknown as CapBreach;
    const member = breach.userId === undefined ? undefined : memberName(breach.userId);
    if (breach.cap.scope === "user" && member === undefined)
      return m["error.capReached"]({}, { locale });
    return capReachedText(breach, { ...(member !== undefined && { member }), timeZone, locale });
  }
  if (code === "invalidEvidenceCount") {
    const { min, max } = refusalData(error) as { min: number; max: number };
    return m["error.invalidEvidenceCount.range"]({ min, max }, { locale });
  }
  return refusalMessage(error, locale);
}

/**
 * The client's own checks on a claim's note and image count, before anything
 * is uploaded: the note first, then the images against `max`.
 */
export function claimIssue(
  note: string,
  imageCount: number,
  { locale = getLocale(), max = CLAIM_EVIDENCE_MAX }: { locale?: Locale; max?: number } = {},
): string | null {
  if (note.trim().length > ENTRY_DESCRIPTION_MAX)
    return m["missionClaim.noteTooLong"]({ max: ENTRY_DESCRIPTION_MAX }, { locale });
  if (imageCount > max) return m["missionClaim.tooManyImages"]({ max }, { locale });
  return null;
}

/** Why a Team may not claim a Mission (`missions.get`'s `claimBlockedBy`), as a sentence. */
export function claimBlockedText(block: ClaimBlock, locale: Locale = getLocale()): string {
  return m[`mission.claimBlocked.${block}`]({}, { locale });
}

/**
 * A MissionClaim write's refusal as a sentence. `invalidTransition` means the
 * Mission is no longer open when claiming, and the claim moved on when
 * editing; the Competition and Team refusals read as Claim's disabled reasons
 * do. `invalidEvidenceCount` gives the allowance the refusal carries, and
 * `invalidDescription` speaks of the note. Anything else is `refusalMessage`'s.
 */
export function claimRefusalText(
  error: unknown,
  write: "create" | "edit",
  locale: Locale = getLocale(),
): string {
  const code = refusalCode(error);
  switch (code) {
    case "invalidTransition":
      return write === "create"
        ? claimBlockedText(code, locale)
        : m["missionClaim.changedMeanwhile"]({}, { locale });
    case "notOnTeam":
    case "competitionEnded":
    case "competitionNotActive":
    case "claimPending":
    case "completionLimitReached":
      return claimBlockedText(code, locale);
    case "invalidDescription":
      return m["missionClaim.noteTooLong"]({ max: ENTRY_DESCRIPTION_MAX }, { locale });
    case "invalidEvidenceCount": {
      const { max } = refusalData(error) as { max: number };
      return m["missionClaim.tooManyImages"]({ max }, { locale });
    }
    default:
      return refusalMessage(error, locale);
  }
}
