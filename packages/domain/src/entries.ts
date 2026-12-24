import { type Locale, m } from "@urban-legends/i18n";
import type { Configuration } from "./configuration";
import type { DeletedUser } from "./index";

// The rules an Entry is recorded, scored and capped by, shared by the backend
// and both apps (CONTEXT.md: Entry, Tier, Group qualification rule, Cap).

// The longest Entry description, trimmed, in characters.
export const ENTRY_DESCRIPTION_MAX = 280;

// The image types Evidence may be uploaded as, and the largest upload in bytes.
export const EVIDENCE_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const EVIDENCE_MAX_BYTES = 10 * 1024 * 1024;

export type EvidenceContentType = (typeof EVIDENCE_CONTENT_TYPES)[number];

export function isEvidenceContentType(type: string): type is EvidenceContentType {
  return (EVIDENCE_CONTENT_TYPES as readonly string[]).includes(type);
}

// Every status an Entry moves through (docs/storage-schema.md, `entries`). The
// reads never return a `deleted` one.
const ENTRY_STATUSES = ["incomplete", "pending", "approved", "rejected", "deleted"] as const;
export type EntryStatus = (typeof ENTRY_STATUSES)[number];

// How a roster member is shown: a deleted User is the `DeletedUser` marker.
type UserIdentity = DeletedUser | { displayName: string; imageUrl?: string | undefined };

// One member of an Entry's roster as the reads serve it, in roster order.
export type EntryRosterMember<UserId extends string = string> = {
  userId: UserId;
  user: UserIdentity;
  fulfilled: boolean;
};

type Tier = Configuration["scoring"]["tiers"][number];

/** The Tier `tierKey` names in `config`, or undefined when it has none. */
export function findTier(config: Configuration, tierKey: string): Tier | undefined {
  return config.scoring.tiers.find((tier) => tier.key === tierKey);
}

type EntryScore = {
  // Whether the Group qualification rule holds, so the Tier's group points apply.
  groupQualified: boolean;
  // The Tier's individual or group amount, whichever applies.
  tierPoints: number;
  // The Entry's total, which the Ledger splits across its Participations.
  points: number;
};

// Absorbs the rounding in a ratio such as 0.6 against 3 of 5.
const RATIO_EPSILON = 1e-9;

/**
 * What an Entry scores under `config`: group points when the Group
 * qualification rule holds for `fulfilledCount` of a Team of `teamSize`,
 * individual points otherwise. Throws on a Tier key the Configuration lacks,
 * which callers refuse before scoring.
 */
export function scoreEntry(
  config: Configuration,
  {
    tierKey,
    fulfilledCount,
    teamSize,
  }: { tierKey: string; fulfilledCount: number; teamSize: number },
): EntryScore {
  const tier = findTier(config, tierKey);
  if (tier === undefined) throw new Error(`scoreEntry: no Tier "${tierKey}"`);

  const rule = config.scoring.groupRule;
  const groupQualified =
    rule.kind === "ratio"
      ? teamSize > 0 && fulfilledCount / teamSize >= rule.min - RATIO_EPSILON
      : fulfilledCount >= rule.min;
  const tierPoints = groupQualified ? tier.points.group : tier.points.individual;
  return { groupQualified, tierPoints, points: tierPoints };
}

type Cap = Configuration["caps"][number];
type CapWindow = Cap["window"];

// An Entry as the Caps see it: its Team, its roster in order (creator first),
// when it happened and whether the Group qualification rule holds for it. For
// an approved Entry `groupQualified` is its Basis's; for an unapproved one it is
// `scoreEntry`'s rule over its declared roster against the Team's live size.
export type CapEntry = {
  teamId: string;
  roster: readonly string[];
  occurredAt: number;
  groupQualified: boolean;
};

// The Cap an Entry would break: the member it caught (user-scope Caps only) and
// the start of the day or week it would break it in. A `type` alias so it can
// travel in a `ConvexError` as the `capReached` Refusal.
export type CapBreach = { cap: Cap; userId?: string; windowStart: number };

// Reads `instant`'s clock fields in `timeZone` by name, as numbers.
function zonedParts(
  instant: number,
  timeZone: string,
  fields: Intl.DateTimeFormatOptions,
): (type: Intl.DateTimeFormatPartTypes) => number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, ...fields }).formatToParts(instant);
  return (type) => Number(parts.find((p) => p.type === type)?.value);
}

// The local calendar date `instant` falls on in `timeZone`, as a UTC midnight.
function localDate(instant: number, timeZone: string): number {
  const part = zonedParts(instant, timeZone, { year: "numeric", month: "2-digit", day: "2-digit" });
  return Date.UTC(part("year"), part("month") - 1, part("day"));
}

// How far `timeZone`'s clock runs ahead of UTC at `instant`, in ms.
function zoneOffset(instant: number, timeZone: string): number {
  const whole = Math.floor(instant / 1000) * 1000;
  const part = zonedParts(whole, timeZone, {
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  return (
    Date.UTC(
      part("year"),
      part("month") - 1,
      part("day"),
      part("hour"),
      part("minute"),
      part("second"),
    ) - whole
  );
}

// The instant a local midnight (given as its date's UTC midnight) names in
// `timeZone`. The offset is checked again at the first guess, so a midnight on a
// DST change takes that side's offset.
function localMidnight(date: number, timeZone: string): number {
  const guess = date - zoneOffset(date, timeZone);
  return date - zoneOffset(guess, timeZone);
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The day, or Monday-start ISO week, `instant` falls in, measured in the
 * Competition's `timeZone`: `[start, end)`. A DST day is 23 or 25 hours long.
 * The backend reads the Entries a Cap counts within it.
 */
export function capWindow(
  window: CapWindow,
  instant: number,
  timeZone: string,
): { start: number; end: number } {
  const date = localDate(instant, timeZone);
  // getUTCDay: Sunday 0 … Saturday 6; ISO weeks start on Monday.
  const first = window === "day" ? date : date - ((new Date(date).getUTCDay() + 6) % 7) * DAY_MS;
  const days = window === "day" ? 1 : 7;
  return {
    start: localMidnight(first, timeZone),
    end: localMidnight(first + days * DAY_MS, timeZone),
  };
}

// How full a Cap is for a candidate: the Entries that already count in its
// window, the candidate left out, for its Team or for one roster member.
type CapUsage = CapBreach & { count: number };

type CapCheck = {
  caps: readonly Cap[];
  timeZone: string;
  candidate: CapEntry;
  counted: readonly CapEntry[];
};

// Every Cap that applies to `candidate`, in configured order and, for a
// user-scope Cap, once per member in roster order.
function capUsages({ caps, timeZone, candidate, counted }: CapCheck): CapUsage[] {
  return caps.flatMap((cap) => {
    if (cap.counts === "group" && !candidate.groupQualified) return [];

    const { start, end } = capWindow(cap.window, candidate.occurredAt, timeZone);
    const inBucket = counted.filter(
      (e) =>
        e.occurredAt >= start && e.occurredAt < end && (cap.counts === "all" || e.groupQualified),
    );
    if (cap.scope === "team") {
      const count = inBucket.filter((e) => e.teamId === candidate.teamId).length;
      return [{ cap, windowStart: start, count }];
    }
    return candidate.roster.map((userId) => ({
      cap,
      userId,
      windowStart: start,
      count: inBucket.filter((e) => e.roster.includes(userId)).length,
    }));
  });
}

/**
 * The first Cap `candidate` would break, or null. Caps are taken in configured
 * order and, for a user-scope Cap, the roster in roster order. `counted` holds
 * the Entries that count: `incomplete`, `pending` and `approved` ones, never the
 * candidate itself; any outside a Cap's window, or not group under a
 * `counts: "group"` Cap, are ignored here. A candidate that isn't group never
 * breaks a `counts: "group"` Cap.
 */
export function capBreach(check: CapCheck): CapUsage | null {
  return capUsages(check).find(({ cap, count }) => count >= cap.max) ?? null;
}

/**
 * The Cap with the least room left for `candidate`, the first of them when
 * several are level, or null when none applies.
 */
export function tightestCap(check: CapCheck): CapUsage | null {
  const room = ({ cap, count }: CapUsage) => cap.max - count;
  return capUsages(check).reduce<CapUsage | null>(
    (tightest, usage) => (tightest === null || room(usage) < room(tightest) ? usage : tightest),
    null,
  );
}

const CAP_SENTENCE = {
  user: { day: m["error.capReached.userDay"], week: m["error.capReached.userWeek"] },
  team: { day: m["error.capReached.teamDay"], week: m["error.capReached.teamWeek"] },
} as const;

/**
 * The `capReached` Refusal as a sentence naming the member it caught (a
 * user-scope Cap's `member`, which the caller resolves from `userId`), the day
 * or week in the Competition's `timeZone` and the limit, e.g. "Ana already has
 * 1 entry on Mar 12 (limit: 1 per person per day)."
 */
export function capReachedText(
  { cap, windowStart }: CapBreach,
  { member, timeZone, locale }: { member?: string | DeletedUser; timeZone: string; locale: Locale },
): string {
  const count = cap.max;
  const entries = (
    cap.counts === "group" ? m["error.capReached.groupEntries"] : m["error.capReached.entries"]
  )({ count }, { locale });
  // ADR-0009: code guards Intl. The fallback ISO date reads midday, which lands
  // on the window's local date in any zone within 12 hours of UTC.
  const date =
    typeof Intl === "undefined"
      ? new Date(windowStart + DAY_MS / 2).toISOString().slice(0, 10)
      : new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone }).format(
          windowStart,
        );

  if (cap.scope === "team")
    return CAP_SENTENCE.team[cap.window]({ count, entries, date }, { locale });

  if (member === undefined)
    throw new Error("capReachedText: a user-scope Cap needs the member's name");
  const name = typeof member === "string" ? member : m["user.deleted"]({}, { locale });
  return CAP_SENTENCE.user[cap.window]({ member: name, count, entries, date }, { locale });
}
