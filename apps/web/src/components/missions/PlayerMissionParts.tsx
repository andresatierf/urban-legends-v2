import { m } from "@urban-legends/i18n";
import { Badge } from "~/components/ui/badge";
import { formatInstant } from "~/lib/datetime";

// The small pieces the public, manager and MissionClaim pages share. A Team's
// claim state, a claim's client checks and refusal sentences are the domain's
// `teamClaimStateText`, `claimIssue` and `claimRefusalText`, which mobile shares.

type ClaimStatus = "pending" | "approved" | "rejected" | "withdrawn";

const CLAIM_VARIANT = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
  withdrawn: "outline",
} as const satisfies Record<ClaimStatus, string>;

/** A MissionClaim's status, translated. */
export function ClaimStatusBadge({ status }: { status: ClaimStatus }) {
  return <Badge variant={CLAIM_VARIANT[status]}>{m[`missionClaim.status.${status}`]()}</Badge>;
}

/** A Mission's window, both ends in the Competition's zone, which the caller names nearby. */
export function MissionWindow({
  startsAt,
  endsAt,
  timeZone,
}: {
  startsAt: number;
  endsAt: number;
  timeZone: string;
}) {
  return (
    <span>
      {m["mission.window"]({
        start: formatInstant(startsAt, timeZone),
        end: formatInstant(endsAt, timeZone),
      })}
    </span>
  );
}
