import { m } from "@urban-legends/i18n";
import { formatInstant } from "../competition/format";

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
