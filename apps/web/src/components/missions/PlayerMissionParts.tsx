import type { TeamClaimState } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Badge } from "~/components/ui/badge";
import { formatInstant } from "~/lib/datetime";

// The small pieces the public Mission pages and the MissionClaim pages share.
// A claim's client checks and refusal sentences are the domain's `claimIssue`
// and `claimRefusalText`, which mobile shares.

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
