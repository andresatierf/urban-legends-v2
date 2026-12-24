import { m } from "@urban-legends/i18n";
import type { Ref } from "react";
import { Text, View } from "react-native";
import { useTelemetry } from "../telemetry/TelemetryProvider";
import { ListRow } from "./ListRow";

/** How a row stands against its neighbours: sharing its rank, trailing the row above, or leading. */
export type Standing = { tied: true } | { tied: false; gap: number; rankAbove: number } | undefined;

/**
 * One Team in the Standings (docs/design/components.md#domain-components): its
 * rank, name, a muted "Your team" marker, points and gap, the figures in
 * tabular-nums, as one link stop into the Team's screen. Ties read "tied"
 * instead of a gap. `ref` reaches the link, for moving focus to the row.
 */
export function StandingsRow({
  teamId,
  rank,
  name,
  total,
  own,
  standing,
  ref,
}: {
  teamId: string;
  rank: number;
  name: string;
  total: number;
  own: boolean;
  standing: Standing;
  ref?: Ref<View>;
}) {
  const telemetry = useTelemetry();
  const rankText = m["standings.rank"]({ rank });
  const points = m["standings.points"]({ count: total });
  const gap = standingText(standing);
  const label = [rankText, name, own && m["standings.yourTeam"](), points, gap]
    .filter(Boolean)
    .join(", ");

  return (
    <ListRow
      href={{ pathname: "/teams/[teamId]", params: { teamId } }}
      // The Team's screen breaks its total down.
      onOpen={() => telemetry.capture("standings_breakdown_opened", { scope: "team" })}
      ref={ref}
      label={label}
      title={name}
      lead={
        <Text className="min-w-10 font-sans text-body font-semibold text-foreground tabular-nums">
          {rankText}
        </Text>
      }
      meta={
        own && (
          <Text className="font-sans text-body font-regular text-muted-foreground">
            {m["standings.yourTeam"]()}
          </Text>
        )
      }
      trailing={
        <View className="shrink items-end gap-1">
          <Text className="text-right font-sans text-body font-semibold text-foreground tabular-nums">
            {points}
          </Text>
          {gap !== undefined && (
            <Text className="text-right font-sans text-caption font-regular text-muted-foreground tabular-nums">
              {gap}
            </Text>
          )}
        </View>
      }
    />
  );
}

function standingText(standing: Standing) {
  if (standing === undefined) return undefined;
  if (standing.tied) return m["standings.tied"]();
  return m["standings.gap"]({ gap: standing.gap, rank: standing.rankAbove });
}
