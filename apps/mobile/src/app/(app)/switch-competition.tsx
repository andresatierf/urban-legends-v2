import { m } from "@urban-legends/i18n";
import { Pressable, ScrollView, Text, View } from "react-native";
import {
  type CompetitionRow,
  useSelectedCompetition,
  useSwitchCompetition,
} from "../../competition/SelectedCompetitionProvider";
import { STATUS_LABEL, STATUS_TONE } from "../../competition/status";
import { Badge } from "../../components/Badge";

// Open Competitions first, then ended ones under Past. Drafts are dropped here:
// listForViewer returns them to their managers and to Admins, but the phone
// never opens one.
export default function SwitchCompetition() {
  const { competition, competitions } = useSelectedCompetition();
  const select = useSwitchCompetition();
  const open = competitions.filter(
    (row) => row.status === "registration" || row.status === "active",
  );
  const past = competitions.filter((row) => row.status === "ended");

  const item = (row: CompetitionRow) => {
    const selected = row._id === competition?._id;
    return (
      <Pressable
        key={row._id}
        accessibilityRole="button"
        accessibilityLabel={`${row.name}, ${STATUS_LABEL[row.status]()}`}
        accessibilityState={{ selected }}
        onPress={() => select(row._id)}
        className={`gap-1 rounded-lg border p-4 ${selected ? "border-primary bg-card" : "border-border bg-card"}`}
      >
        <Text className="font-sans font-semibold text-card-foreground">{row.name}</Text>
        <Badge tone={STATUS_TONE[row.status]} label={STATUS_LABEL[row.status]()} />
      </Pressable>
    );
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-3 p-6">
      {open.length === 0 && past.length === 0 && (
        <Text className="font-sans font-regular text-muted-foreground">
          {m["competition.switchEmpty"]()}
        </Text>
      )}
      {open.map(item)}
      {past.length > 0 && (
        <View className="gap-3 pt-3">
          <Text
            accessibilityRole="header"
            className="font-sans text-title font-semibold text-foreground"
          >
            {m["competition.past"]()}
          </Text>
          {past.map(item)}
        </View>
      )}
    </ScrollView>
  );
}
