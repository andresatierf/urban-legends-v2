import { api } from "@urban-legends/backend/api";
import { teamClaimStateText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { Badge } from "../../../components/Badge";
import { Button } from "../../../components/Button";
import { ListFilter } from "../../../components/ListFilter";
import { ListEmpty, ListRow, RowList, RowMeta } from "../../../components/ListRow";
import { Loading } from "../../../components/Loading";
import {
  MISSION_STATUS_LABEL,
  MISSION_STATUS_TONE,
  missionWindow,
} from "../../../missions/MissionParts";

type Row = FunctionReturnType<typeof api.missions.list>[number];
type Shown = "all" | "open" | "closed";

const SHOWN: readonly { value: Shown; label: () => string }[] = [
  { value: "all", label: m["mission.filter.all"] },
  { value: "open", label: m["mission.filter.open"] },
  { value: "closed", label: m["mission.filter.closed"] },
];

// The selected Competition's published Missions, for every viewer: open ones
// ending soonest first, then closed ones most recently ended first, as
// missions.list orders them, flat under a Show filter (docs/design/screens.md#lists).
// A viewer on a live Team also sees its claim state.
export default function Missions() {
  const competition = useCompetition();
  const missions = useQuery(api.missions.list, { competitionId: competition._id });
  const [shown, setShown] = useState<Shown>("all");

  if (missions === undefined) return <Loading />;
  const rows = missions.filter((row) => shown === "all" || row.status === shown);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-4">
      <Text className="font-sans text-body font-regular text-muted-foreground">
        {m["competition.timesIn"]({ timezone: competition.timezone })}
      </Text>
      {missions.length === 0 ? (
        <ListEmpty sentence={m["mission.none"]()} />
      ) : (
        <>
          <ListFilter
            label={m["mission.filter"]()}
            options={SHOWN.map(({ value, label }) => ({ value, label: label() }))}
            value={shown}
            onChange={setShown}
          />
          <MissionRows
            rows={rows}
            timezone={competition.timezone}
            onShowAll={() => setShown("all")}
          />
        </>
      )}
    </ScrollView>
  );
}

function MissionRows({
  rows,
  timezone,
  onShowAll,
}: {
  rows: Row[];
  timezone: string;
  onShowAll: () => void;
}) {
  if (rows.length === 0) {
    return (
      <ListEmpty
        sentence={m["mission.emptyFiltered"]()}
        action={<Button label={m["mission.showAll"]()} variant="secondary" onPress={onShowAll} />}
      />
    );
  }
  return (
    <RowList>
      {rows.map((row) => (
        <MissionRow key={row.missionId} row={row} timezone={timezone} />
      ))}
    </RowList>
  );
}

// One Mission: its title and points, its window, its status Badge and, for a
// Player, the Team's claim state as muted text.
function MissionRow({ row, timezone }: { row: Row; timezone: string }) {
  const points = m["mission.points"]({ count: row.points });
  const window = missionWindow(row, timezone);
  const status = MISSION_STATUS_LABEL[row.status]();
  const claimState = row.claimState === undefined ? undefined : teamClaimStateText(row.claimState);
  const label = [row.title, points, window, status, claimState].filter(Boolean).join(", ");

  return (
    <ListRow
      href={{ pathname: "/missions/[missionId]", params: { missionId: row.missionId } }}
      label={label}
      title={row.title}
      meta={
        <>
          <RowMeta>{window}</RowMeta>
          <View className="flex-row flex-wrap items-center gap-2">
            <Badge tone={MISSION_STATUS_TONE[row.status]} label={status} />
            {claimState !== undefined && <RowMeta>{claimState}</RowMeta>}
          </View>
        </>
      }
      trailing={
        <Text className="shrink font-sans text-body font-semibold text-foreground tabular-nums">
          {points}
        </Text>
      }
    />
  );
}
