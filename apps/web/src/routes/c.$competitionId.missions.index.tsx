import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { type TeamClaimState, teamClaimStateText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { FilteredList } from "~/components/FilteredList";
import { ListRow, RowList, rowTitleLink } from "~/components/ListRow";
import { MissionWindow } from "~/components/missions/PlayerMissionParts";
import { PageHeader } from "~/components/PageHeader";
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

const SHOW = ["all", "open", "closed"] as const;
type Show = (typeof SHOW)[number];

// The published Missions, open ones ending soonest first, then closed ones, for
// anyone, signed out included: a flat list under a Show filter
// (docs/design/screens.md#lists-grouped-for-your-own-work-flat-with-filters-otherwise).
function MissionsList() {
  const { competition } = useCompetitionScope();
  const missions = useQuery(api.missions.list, { competitionId: competition._id });
  const [show, setShow] = useState<Show>("all");
  const shown = missions?.filter((mission) => show === "all" || mission.status === show);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <PageHeader
        title={m["section.missions"]()}
        meta={m["competition.timesIn"]({ timezone: competition.timezone })}
      />
      {missions === undefined || shown === undefined ? (
        <LoadingView />
      ) : missions.length === 0 ? (
        <EmptyState sentence={m["mission.none"]()} />
      ) : (
        <FilteredList
          label={m["mission.filter"]()}
          value={show}
          onChange={setShow}
          options={SHOW.map((value) => ({ value, label: m[`mission.filter.${value}`]() }))}
          everything="all"
          empty={m["mission.emptyFiltered"]()}
          clear={m["mission.showAll"]()}
          shown={shown.length}
        >
          <RowList label={m["section.missions"]()}>
            {shown.map((mission) => (
              <MissionRow key={mission.missionId} mission={mission} />
            ))}
          </RowList>
        </FilteredList>
      )}
    </div>
  );
}

type Mission = FunctionReturnType<typeof api.missions.list>[number];

// A viewer on a live Team also sees that Team's state on each row; on a closed
// Mission only a pending or completed one, since nothing there is claimable any more.
function MissionRow({ mission }: { mission: Mission }) {
  const { competition } = useCompetitionScope();
  const state = mission.claimState;
  const showState =
    state !== undefined && (mission.status === "open" || state.kind !== "claimable");
  return (
    <ListRow
      title={
        <Link
          to="/c/$competitionId/missions/$missionId"
          params={{ competitionId: competition._id, missionId: mission.missionId }}
          className={rowTitleLink}
        >
          {mission.title}
        </Link>
      }
      status={
        <>
          {mission.status === "closed" && <Badge {...statusBadge("mission", "closed")} />}
          {showState && (
            <Badge tone={CLAIM_STATE_TONE[state.kind]}>{teamClaimStateText(state)}</Badge>
          )}
        </>
      }
      meta={
        <>
          <span className="tabular-nums">{m["mission.points"]({ count: mission.points })}</span>
          <MissionWindow
            startsAt={mission.startsAt}
            endsAt={mission.endsAt}
            timeZone={competition.timezone}
          />
        </>
      }
    />
  );
}
