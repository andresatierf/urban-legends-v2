import { m } from "@urban-legends/i18n";
import { formatInstant } from "~/lib/datetime";

// The small pieces the public, manager and MissionClaim pages share. A Team's
// claim state, a claim's client checks and refusal sentences are the domain's
// `teamClaimStateText`, `claimIssue` and `claimRefusalText`, which mobile shares.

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
