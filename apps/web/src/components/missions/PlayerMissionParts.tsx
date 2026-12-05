import { ENTRY_DESCRIPTION_MAX, refusalCode, refusalMessage, type TeamClaimState } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Badge } from "~/components/ui/badge";
import { formatInstant } from "~/lib/datetime";

// The small pieces the public Mission pages and the MissionClaim pages share.

/** The most images of Evidence one claim carries, as `missionClaims` checks it. */
export const CLAIM_EVIDENCE_MAX = 10;

/** The client's own checks on a claim's note and Evidence, before anything is uploaded. */
export function claimIssue(note: string, imageCount: number): string | null {
  if (note.trim().length > ENTRY_DESCRIPTION_MAX) return m["claim.noteTooLong"]({ max: ENTRY_DESCRIPTION_MAX });
  if (imageCount > CLAIM_EVIDENCE_MAX) return m["claim.tooManyImages"]({ max: CLAIM_EVIDENCE_MAX });
  return null;
}

/**
 * A claim write's refusal as a sentence. `invalidTransition` means the Mission
 * is no longer open when claiming, and the claim moved on when editing; the
 * Competition and Team refusals read as Claim's disabled reasons do.
 */
export function claimRefusalText(error: unknown, write: "create" | "edit"): string {
  const code = refusalCode(error);
  switch (code) {
    case "invalidTransition":
      return write === "create" ? m["missions.blocked.invalidTransition"]() : m["claim.changedMeanwhile"]();
    case "notOnTeam":
    case "competitionEnded":
    case "competitionNotActive":
    case "claimPending":
    case "completionLimitReached":
      return m[`missions.blocked.${code}`]();
    case "invalidDescription":
      return m["claim.noteTooLong"]({ max: ENTRY_DESCRIPTION_MAX });
    case "invalidEvidenceCount":
      return m["claim.tooManyImages"]({ max: CLAIM_EVIDENCE_MAX });
    default:
      return refusalMessage(error);
  }
}

export type ClaimStatus = "pending" | "approved" | "rejected" | "withdrawn";

const CLAIM_VARIANT = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
  withdrawn: "outline",
} as const satisfies Record<ClaimStatus, string>;

/** A MissionClaim's status, translated. */
export function ClaimStatusBadge({ status }: { status: ClaimStatus }) {
  return <Badge variant={CLAIM_VARIANT[status]}>{m[`claim.status.${status}`]()}</Badge>;
}

/** A Mission's window, both ends in the Competition's zone, which the caller names nearby. */
export function MissionWindow({ startsAt, endsAt, timeZone }: { startsAt: number; endsAt: number; timeZone: string }) {
  return (
    <span>
      {formatInstant(startsAt, timeZone)} – {formatInstant(endsAt, timeZone)}
    </span>
  );
}

/**
 * The viewer's Team's standing on a Mission, as one word. A claimable Mission
 * that still allows more than one completion says how many ("3 left"); with
 * one or unlimited completions left it is just Claimable.
 */
export function claimStateText(state: TeamClaimState): string {
  switch (state.kind) {
    case "pending":
      return m["missions.state.pending"]();
    case "completed":
      return m["missions.state.completed"]();
    case "claimable":
      return state.completionsLeft !== null && state.completionsLeft > 1
        ? m["missions.state.left"]({ count: state.completionsLeft })
        : m["missions.state.claimable"]();
  }
}
