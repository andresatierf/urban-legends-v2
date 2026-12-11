import { m } from "@urban-legends/i18n";
import { Text, View } from "react-native";

/**
 * A Team's rank (absent for a Team outside the Standings) and total, from
 * `standings.forTeam`: the Team screen's and My Team's summary, and Home's
 * card (docs/design/components.md#domain-components). One stop that reads
 * "#1, 120 points"; the figures in tabular-nums, wrapping at large text.
 * `onCard` takes the card's foreground colour.
 */
export function TeamPoints({
  rank,
  total,
  onCard = false,
  testID,
}: {
  rank: number | undefined;
  total: number;
  onCard?: boolean;
  testID?: string;
}) {
  const text = `font-sans font-semibold tabular-nums ${onCard ? "text-card-foreground" : "text-foreground"}`;
  const rankText = rank === undefined ? undefined : m["standings.rank"]({ rank });
  const points = m["standings.points"]({ count: total });
  return (
    <View
      testID={testID}
      accessible
      aria-label={[rankText, points].filter(Boolean).join(", ")}
      className="flex-row flex-wrap gap-x-4"
    >
      {rankText !== undefined && <Text className={text}>{rankText}</Text>}
      <Text className={text}>{points}</Text>
    </View>
  );
}
