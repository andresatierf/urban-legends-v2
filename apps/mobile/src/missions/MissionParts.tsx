import { m } from "@urban-legends/i18n";
import { formatInstant } from "../competition/format";
import type { BadgeTone } from "../components/Badge";

type MissionStatus = "draft" | "open" | "closed";
type ClaimStatus = "pending" | "approved" | "rejected" | "withdrawn";

/** Each Mission status's translated label. */
export const MISSION_STATUS_LABEL: Record<MissionStatus, () => string> = {
  draft: m["mission.status.draft"],
  open: m["mission.status.open"],
  closed: m["mission.status.closed"],
};

/** Each Mission status's Badge tone: open is live, closed finished (docs/design/components.md#badge). */
export const MISSION_STATUS_TONE: Record<MissionStatus, BadgeTone> = {
  draft: "neutral",
  open: "success",
  closed: "neutral",
};

/** Each MissionClaim status's translated label. */
export const CLAIM_STATUS_LABEL: Record<ClaimStatus, () => string> = {
  pending: m["missionClaim.status.pending"],
  approved: m["missionClaim.status.approved"],
  rejected: m["missionClaim.status.rejected"],
  withdrawn: m["missionClaim.status.withdrawn"],
};

/** Each MissionClaim status's Badge tone (docs/design/components.md#badge). */
export const CLAIM_STATUS_TONE: Record<ClaimStatus, BadgeTone> = {
  pending: "info",
  approved: "success",
  rejected: "danger",
  withdrawn: "neutral",
};

/** A Mission's window as wall times in the Competition's zone. */
export function missionWindow(
  mission: { startsAt: number; endsAt: number },
  timeZone: string,
): string {
  return m["mission.window"]({
    start: formatInstant(mission.startsAt, timeZone),
    end: formatInstant(mission.endsAt, timeZone),
  });
}

/** The most images of Evidence a claim carries, as the server refuses beyond it. */
export { CLAIM_EVIDENCE_MAX } from "@urban-legends/domain";
