import { m } from "@urban-legends/i18n";
import { ScrollView, View } from "react-native";
import {
  type CompetitionRow,
  useSelectedCompetition,
  useSwitchCompetition,
} from "../../competition/SelectedCompetitionProvider";
import { STATUS_LABEL, STATUS_TONE } from "../../competition/status";
import { Badge } from "../../components/Badge";
import { ListEmpty, ListRow, RowList, RowMeta, RowSection } from "../../components/ListRow";

// Open Competitions first, then ended ones under Past, as ListRows
// (docs/design/components.md#patterns). Drafts are dropped here: listForViewer
// returns them to their managers and to Admins, but the phone never opens one.
export default function SwitchCompetition() {
  const { competitions } = useSelectedCompetition();
  const open = competitions.filter(
    (row) => row.status === "registration" || row.status === "active",
  );
  const past = competitions.filter((row) => row.status === "ended");

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-4">
      {open.length + past.length === 0 && <ListEmpty sentence={m["competition.switchEmpty"]()} />}
      <CompetitionRows rows={open} />
      {past.length > 0 && (
        <RowSection title={m["competition.past"]()}>
          <CompetitionRows rows={past} />
        </RowSection>
      )}
    </ScrollView>
  );
}

// Picking a row selects that Competition and opens its Home.
function CompetitionRows({ rows }: { rows: CompetitionRow[] }) {
  const { competition } = useSelectedCompetition();
  const select = useSwitchCompetition();
  if (rows.length === 0) return null;
  return (
    <RowList>
      {rows.map((row) => (
        <CompetitionItem
          key={row._id}
          row={row}
          current={row._id === competition?._id}
          onPress={() => select(row._id)}
        />
      ))}
    </RowList>
  );
}

// One Competition: its name and status Badge; the current one is selected and says "Current".
function CompetitionItem({
  row,
  current,
  onPress,
}: {
  row: CompetitionRow;
  current: boolean;
  onPress: () => void;
}) {
  const status = STATUS_LABEL[row.status]();
  const label = [row.name, status, current ? m["competition.current"]() : undefined]
    .filter((part) => part !== undefined)
    .join(", ");
  return (
    <ListRow
      onPress={onPress}
      label={label}
      title={row.name}
      selected={current}
      meta={
        <View className="flex-row flex-wrap items-center gap-2">
          <Badge tone={STATUS_TONE[row.status]} label={status} />
          {current && <RowMeta>{m["competition.current"]()}</RowMeta>}
        </View>
      }
    />
  );
}
