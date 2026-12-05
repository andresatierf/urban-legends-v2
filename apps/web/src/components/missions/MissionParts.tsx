import type { MissionDraft } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { formatInstant } from "~/lib/datetime";

// The small pieces the manager's Mission pages share.

/** How many claims wait for review, as a manager reads it. */
export function pendingText(count: number): string {
  return count === 0 ? m["manageMissions.noPending"]() : m["manageMissions.pending"]({ count });
}

/** Points, the window in the Competition's zone and the completion limit, on one line. */
export function MissionFacts({ mission, timeZone }: { mission: MissionDraft; timeZone: string }) {
  const limit = mission.maxCompletionsPerTeam;
  return (
    <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
      <span>{m["manageMissions.points"]({ count: mission.points })}</span>
      <span>
        {formatInstant(mission.startsAt, timeZone)} – {formatInstant(mission.endsAt, timeZone)}
      </span>
      <span>
        {limit === null ? m["manageMissions.unlimitedCompletions"]() : m["manageMissions.limit"]({ count: limit })}
      </span>
    </span>
  );
}

export function MissionReadOnlyNote() {
  return <p className="rounded-lg bg-muted px-4 py-3 text-sm">{m["manageMissions.ended"]()}</p>;
}
