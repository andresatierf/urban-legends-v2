import { api } from "@urban-legends/backend/api";
import { TEAM_NAME_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { InlineRefusal, useInlineRefusal } from "../../../components/InlineRefusal";

type JoinPolicy = "open" | "closed";

const DESCRIPTION = {
  open: () => m["teams.joinPolicyOpenDescription"](),
  closed: () => m["teams.joinPolicyClosedDescription"](),
} satisfies Record<JoinPolicy, () => string>;

// Creates a Team with the viewer as its Captain. Only a Spectator during
// registration is offered the way here; the server refuses anyone else inline.
// Once the write lands the viewer is a Captain: the modal pops back to the
// tabs, which have switched to the player ones, on My Team.
export default function NewTeam() {
  const competition = useCompetition();
  const create = useMutation(api.teams.create);
  const router = useRouter();
  const { message, pending, run } = useInlineRefusal();
  const [name, setName] = useState("");
  const [joinPolicy, setJoinPolicy] = useState<JoinPolicy>("open");
  const [invalidName, setInvalidName] = useState(false);

  const submit = async () => {
    const trimmed = name.trim();
    const invalid = trimmed === "" || trimmed.length > TEAM_NAME_MAX;
    setInvalidName(invalid);
    if (invalid) return;
    if (await run(() => create({ competitionId: competition._id, name: trimmed, joinPolicy }))) {
      router.dismissTo("/team");
    }
  };

  const option = (value: JoinPolicy) => {
    const checked = joinPolicy === value;
    return (
      <Pressable
        key={value}
        accessibilityRole="radio"
        accessibilityState={{ checked }}
        onPress={() => setJoinPolicy(value)}
        className={`gap-1 rounded-md border bg-card px-4 py-3 ${checked ? "border-primary" : "border-border"}`}
      >
        <Text className="font-sans font-medium text-card-foreground">{m[`teams.joinPolicy.${value}`]()}</Text>
        <Text className="font-sans text-muted-foreground">{DESCRIPTION[value]()}</Text>
      </Pressable>
    );
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-6" keyboardShouldPersistTaps="handled">
      <View className="gap-2">
        <Text className="font-sans font-medium text-foreground">{m["teams.name"]()}</Text>
        <TextInput
          accessibilityLabel={m["teams.name"]()}
          value={name}
          onChangeText={setName}
          className="rounded-md border border-input bg-background px-3 py-2 font-sans text-foreground"
        />
      </View>
      <View accessibilityRole="radiogroup" className="gap-2">
        <Text className="font-sans font-medium text-foreground">{m["teams.joinPolicyLegend"]()}</Text>
        {option("open")}
        {option("closed")}
      </View>
      <View className="gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: pending }}
          disabled={pending}
          onPress={() => void submit()}
          className="items-center rounded-md bg-primary px-4 py-3"
        >
          <Text className="font-sans font-medium text-primary-foreground">{m["teams.submit"]()}</Text>
        </Pressable>
        <InlineRefusal message={invalidName ? m["error.invalidName"]() : message} />
      </View>
    </ScrollView>
  );
}
