import { m } from "@urban-legends/i18n";
import { Text, View } from "react-native";

/**
 * A Team's rank (absent for a Team outside the Standings) and total, from
 * `standings.forTeam`: Home's Team card. `onCard` takes the card's foreground
 * colour.
 */
export function TeamPoints({
  rank,
  total,
  onCard = false,
}: {
  rank: number | undefined;
  total: number;
  onCard?: boolean;
}) {
  const text = `font-sans font-semibold ${onCard ? "text-card-foreground" : "text-foreground"}`;
  return (
    <View className="flex-row gap-4">
      {rank !== undefined && <Text className={text}>{m["standings.rank"]({ rank })}</Text>}
      <Text className={text}>{m["standings.points"]({ count: total })}</Text>
    </View>
  );
}
