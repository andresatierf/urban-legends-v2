import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { type TeamClaimState, teamClaimStateText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { MissionWindow } from "~/components/missions/PlayerMissionParts";
import { EmptyState, LoadingView } from "~/components/states";
import { Badge, type BadgeTone } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";
import { useCompetitionScope } from "~/lib/competitionScope";

export const Route = createFileRoute("/c/$competitionId/missions/")({
  component: MissionsList,
});

// The Team's claim state on a row, toned by the Badge rule (docs/design/components.md#badge).
const CLAIM_STATE_TONE = {
  claimable: "neutral",
  pending: "info",
  completed: "success",
} as const satisfies Record<TeamClaimState["kind"], BadgeTone>;

const nameLink = "truncate font-semibold text-primary underline-offset-4 hover:underline";

// The published Missions, open ones ending soonest first, then closed ones, for
// anyone, signed out included. A viewer on a live Team also sees that Team's
// state on each row; on a closed Mission only a pending or completed one, since
// nothing there is claimable any more.
function MissionsList() {
  const { competition } = useCompetitionScope();
  const missions = useQuery(api.missions.list, { competitionId: competition._id });
  const competitionId = competition._id;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-heading font-semibold tracking-tight">{m["section.missions"]()}</h1>
        <p className="text-body text-muted-foreground">
          {m["competition.timesIn"]({ timezone: competition.timezone })}
        </p>
      </div>
      {missions === undefined ? (
        <LoadingView />
      ) : missions.length === 0 ? (
        <EmptyState title={m["mission.emptyTitle"]()} body={m["mission.emptyBody"]()} />
      ) : (
        <ul
          aria-label={m["section.missions"]()}
          className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10"
        >
          {missions.map((mission) => {
            const state = mission.claimState;
            const showState =
              state !== undefined && (mission.status === "open" || state.kind !== "claimable");
            return (
              <li
                key={mission.missionId}
                aria-label={mission.title}
                className="flex flex-col gap-1 px-4 py-3"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Link
                    to="/c/$competitionId/missions/$missionId"
                    params={{ competitionId, missionId: mission.missionId }}
                    className={`${nameLink} min-w-0 flex-1`}
                  >
                    {mission.title}
                  </Link>
                  {mission.status === "closed" && <Badge {...statusBadge("mission", "closed")} />}
                  {showState && (
                    <Badge tone={CLAIM_STATE_TONE[state.kind]} data-testid="claim-state">
                      {teamClaimStateText(state)}
                    </Badge>
                  )}
                </div>
                <p className="flex flex-wrap gap-x-3 text-body text-muted-foreground">
                  <span>{m["mission.points"]({ count: mission.points })}</span>
                  <MissionWindow
                    startsAt={mission.startsAt}
                    endsAt={mission.endsAt}
                    timeZone={competition.timezone}
                  />
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
