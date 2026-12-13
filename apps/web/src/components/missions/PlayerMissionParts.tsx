import { useState } from "react";
import { formatWindow } from "~/lib/datetime";

// The small pieces the public, manager and MissionClaim pages share. A Team's
// claim state, a claim's client checks and refusal sentences are the domain's
// `teamClaimStateText`, `claimIssue` and `claimRefusalText`, which mobile shares.

/**
 * A Mission's window in the Competition's zone, which the caller names nearby.
 * `now` stays the moment the window mounted: times do not tick (docs/layouts/web.md section 7).
 */
export function MissionWindow({
  startsAt,
  endsAt,
  timeZone,
}: {
  startsAt: number;
  endsAt: number;
  timeZone: string;
}) {
  const [now] = useState(Date.now);
  return <span>{formatWindow(startsAt, endsAt, timeZone, now)}</span>;
}
