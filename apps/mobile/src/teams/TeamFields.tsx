import { TEAM_NAME_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Pressable, Text, TextInput, View } from "react-native";

export type JoinPolicy = "open" | "closed";

const DESCRIPTION = {
  open: () => m["teams.joinPolicyOpenDescription"](),
  closed: () => m["teams.joinPolicyClosedDescription"](),
} satisfies Record<JoinPolicy, () => string>;

/** The client's check of a trimmed Team name; the server checks it again, and that it is free. */
export function teamNameValid(trimmed: string) {
  return trimmed !== "" && trimmed.length <= TEAM_NAME_MAX;
}

/** A Team's name and JoinPolicy, as Create Team and Edit Team ask for them. */
export function TeamFields({
  name,
  onChangeName,
  joinPolicy,
  onChangeJoinPolicy,
}: {
  name: string;
  onChangeName: (name: string) => void;
  joinPolicy: JoinPolicy;
  onChangeJoinPolicy: (joinPolicy: JoinPolicy) => void;
}) {
  const option = (value: JoinPolicy) => {
    const checked = joinPolicy === value;
    return (
      <Pressable
        key={value}
        accessibilityRole="radio"
        accessibilityState={{ checked }}
        onPress={() => onChangeJoinPolicy(value)}
        className={`gap-1 rounded-lg border bg-card px-4 py-3 ${checked ? "border-primary" : "border-border"}`}
      >
        <Text className="font-sans font-semibold text-card-foreground">
          {m[`teams.joinPolicy.${value}`]()}
        </Text>
        <Text className="font-sans font-regular text-muted-foreground">{DESCRIPTION[value]()}</Text>
      </Pressable>
    );
  };

  return (
    <>
      <View className="gap-2">
        <Text className="font-sans font-semibold text-foreground">{m["teams.name"]()}</Text>
        <TextInput
          accessibilityLabel={m["teams.name"]()}
          value={name}
          onChangeText={onChangeName}
          className="rounded-lg border border-input bg-background px-3 py-2 font-sans font-regular text-foreground"
        />
      </View>
      <View accessibilityRole="radiogroup" className="gap-2">
        <Text className="font-sans font-semibold text-foreground">
          {m["teams.joinPolicyLegend"]()}
        </Text>
        {option("open")}
        {option("closed")}
      </View>
    </>
  );
}
