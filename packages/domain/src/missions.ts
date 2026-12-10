import { getLocale, type Locale, m } from "@urban-legends/i18n";
import type { BareRefusalCode, CompetitionStatus } from "./index";

// The rules a Mission is authored by, shared by the backend and both apps'
// forms (CONTEXT.md: Mission, MissionClaim; docs/storage-schema.md `missions`).

// The longest Mission title, trimmed, in characters.
const MISSION_TITLE_MAX = 80;
// The longest Mission criterion (`description`), trimmed, in characters.
const MISSION_DESCRIPTION_MAX = 2000;
// The most points a Mission awards. A Mission is always a reward: penalties are
// Adjustments.
const MISSION_POINTS_MAX = 1000;
// The most images of Evidence one MissionClaim carries; a claim may have none.
export const CLAIM_EVIDENCE_MAX = 10;

// The fields a manager authors. `maxCompletionsPerTeam` is `null` for Unlimited.
export type MissionDraft = {
  title: string;
  description: string;
  startsAt: number;
  endsAt: number;
  points: number;
  maxCompletionsPerTeam: number | null;
};

// Where an issue is shown on the form: `window` covers `startsAt` and `endsAt`
// together.
export type MissionField = "title" | "description" | "window" | "points" | "maxCompletionsPerTeam";

// Each issue is the bare Refusal the backend throws for it.
type MissionIssueCode = Extract<
  BareRefusalCode,
  | "invalidMissionTitle"
  | "invalidMissionDescription"
  | "invalidMissionWindow"
  | "invalidMissionPoints"
  | "invalidCompletionLimit"
>;

export type MissionIssue = { field: MissionField; code: MissionIssueCode };

function lengthWithin(text: string, max: number): boolean {
  const length = text.trim().length;
  return length >= 1 && length <= max;
}

/**
 * Everything wrong with a Mission draft, one issue per field, in form order:
 * title, criterion, window, points, completion limit. Empty when the draft is
 * valid. The backend refuses with the first issue's code.
 */
export function missionIssues(draft: MissionDraft): MissionIssue[] {
  const issues: MissionIssue[] = [];
  if (!lengthWithin(draft.title, MISSION_TITLE_MAX)) {
    issues.push({ field: "title", code: "invalidMissionTitle" });
  }
  if (!lengthWithin(draft.description, MISSION_DESCRIPTION_MAX)) {
    issues.push({ field: "description", code: "invalidMissionDescription" });
  }
  if (!(draft.startsAt < draft.endsAt)) {
    issues.push({ field: "window", code: "invalidMissionWindow" });
  }
  const { points } = draft;
  if (!(Number.isInteger(points) && points >= 1 && points <= MISSION_POINTS_MAX)) {
    issues.push({ field: "points", code: "invalidMissionPoints" });
  }
  const limit = draft.maxCompletionsPerTeam;
  if (limit !== null && !(Number.isInteger(limit) && limit >= 1)) {
    issues.push({ field: "maxCompletionsPerTeam", code: "invalidCompletionLimit" });
  }
  return issues;
}

// Where a Team stands on a Mission: it may claim it, it has a claim awaiting
// review, or it has used every completion. `completionsLeft` counts what a
// repeatable Mission (a limit above 1) has left, and is `null` when nothing is
// counted: an Unlimited Mission or a single-completion one. Drives the
// Missions row (`teamClaimStateText`).
export type TeamClaimState =
  | { kind: "claimable"; completionsLeft: number | null }
  | { kind: "pending" }
  | { kind: "completed" };

/**
 * A Team's claim state from the Mission's `limit` (`null` is Unlimited), the
 * Team's approved-claim count and whether it has a pending claim. A used-up
 * limit wins over a pending claim, since that claim can no longer be approved;
 * a limit lowered below the approved count is still `completed`.
 */
export function teamClaimState({
  limit,
  approvedCount,
  pending,
}: {
  limit: number | null;
  approvedCount: number;
  pending: boolean;
}): TeamClaimState {
  if (limit !== null && approvedCount >= limit) return { kind: "completed" };
  if (pending) return { kind: "pending" };
  return {
    kind: "claimable",
    completionsLeft: limit === null || limit === 1 ? null : limit - approvedCount,
  };
}

/** A Team's claim state as the Missions row's one word: Claimable, "N left", Pending or Completed. */
export function teamClaimStateText(state: TeamClaimState, locale: Locale = getLocale()): string {
  switch (state.kind) {
    case "claimable":
      return state.completionsLeft === null
        ? m["mission.state.claimable"]({}, { locale })
        : m["mission.state.left"]({ count: state.completionsLeft }, { locale });
    case "pending":
      return m["mission.state.pending"]({}, { locale });
    case "completed":
      return m["mission.state.completed"]({}, { locale });
  }
}

// Why a Team may not claim a Mission now: the Refusal a claim gets.
export type ClaimBlock = Extract<
  BareRefusalCode,
  | "notOnTeam"
  | "competitionEnded"
  | "competitionNotActive"
  | "invalidTransition"
  | "claimPending"
  | "completionLimitReached"
>;

/**
 * The Refusal claiming a Mission gets, or `undefined` when the claim may be
 * made. Checked in order: no live Team (`team` absent), an ended Competition,
 * one not running, a Mission that is not open, a pending claim, then a used-up
 * limit. `missionClaims.create` refuses with it and `missions.get` reports it.
 */
export function claimBlock({
  competitionStatus,
  missionStatus,
  team,
}: {
  competitionStatus: CompetitionStatus;
  missionStatus: "draft" | "open" | "closed";
  team: Parameters<typeof teamClaimState>[0] | undefined;
}): ClaimBlock | undefined {
  if (team === undefined) return "notOnTeam";
  if (competitionStatus === "ended") return "competitionEnded";
  if (competitionStatus !== "active") return "competitionNotActive";
  if (missionStatus !== "open") return "invalidTransition";
  if (team.pending) return "claimPending";
  if (team.limit !== null && team.approvedCount >= team.limit) return "completionLimitReached";
  return undefined;
}

type ClaimFields<EntryId extends string> = { note: string; linkedEntryIds: EntryId[] };

// The same set of ids, in any order.
const sameIdSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

/**
 * What a MissionClaim edit sends: only the fields that changed. The note is
 * sent as typed when it differs (compared trimmed when `ignoreNoteWhitespace`);
 * the linked Entries, whole, when the set differs; the Evidence whenever
 * `storageIds` is given, as the whole kept-plus-new set.
 */
export function claimChanges<EntryId extends string, StorageId>(
  before: { note?: string | undefined; linkedEntryIds: readonly EntryId[] },
  after: ClaimFields<EntryId> & { storageIds?: StorageId[] | undefined },
  { ignoreNoteWhitespace }: { ignoreNoteWhitespace: boolean },
): Partial<ClaimFields<EntryId> & { storageIds: StorageId[] }> {
  const { note, linkedEntryIds, storageIds } = after;
  const compared = ignoreNoteWhitespace ? note.trim() : note;
  return {
    ...(compared !== (before.note ?? "") && { note }),
    ...(!sameIdSet(linkedEntryIds, before.linkedEntryIds) && { linkedEntryIds }),
    ...(storageIds !== undefined && { storageIds }),
  };
}
