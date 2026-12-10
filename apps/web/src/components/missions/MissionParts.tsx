import type { MissionDraft } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { MissionWindow } from "./PlayerMissionParts";

// The small pieces the manager's Mission pages share.

/** How many claims wait for review, as a manager reads it. */
export function pendingText(count: number): string {
  return count === 0 ? m["mission.noPendingClaims"]() : m["mission.pendingClaims"]({ count });
}

/** Points, the window in the Competition's zone and the completion limit, on one line. */
export function MissionFacts({ mission, timeZone }: { mission: MissionDraft; timeZone: string }) {
  const limit = mission.maxCompletionsPerTeam;
  return (
    <span className="flex flex-wrap gap-x-3 text-body text-muted-foreground">
      <span>{m["mission.points"]({ count: mission.points })}</span>
      <MissionWindow startsAt={mission.startsAt} endsAt={mission.endsAt} timeZone={timeZone} />
      <span>
        {limit === null ? m["mission.unlimited"]() : m["mission.limit"]({ count: limit })}
      </span>
    </span>
  );
}

export function MissionReadOnlyNote() {
  return <p className="rounded-lg bg-muted px-4 py-3 text-body">{m["mission.manage.ended"]()}</p>;
}
