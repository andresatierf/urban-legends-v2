import type { BareRefusalCode } from "./index";

// The rules a Mission is authored by, shared by the backend and both apps'
// forms (CONTEXT.md: Mission, MissionClaim; docs/storage-schema.md `missions`).

// The longest Mission title, trimmed, in characters.
export const MISSION_TITLE_MAX = 80;
// The longest Mission criterion (`description`), trimmed, in characters.
export const MISSION_DESCRIPTION_MAX = 2000;
// The most points a Mission awards. A Mission is always a reward: penalties are
// Adjustments.
export const MISSION_POINTS_MAX = 1000;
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
export type MissionIssueCode = Extract<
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

// Where a Team stands on a Mission: it may claim it (`completionsLeft` is
// `null` on an Unlimited Mission), it has a claim awaiting review, or it has
// used every completion. Drives the Missions row, "N of M completions left"
// and Claim's disabled reason.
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
  return { kind: "claimable", completionsLeft: limit === null ? null : limit - approvedCount };
}
