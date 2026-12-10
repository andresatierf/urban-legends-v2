import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { InlineRefusal, useInlineRefusal } from "../../../components/InlineRefusal";
import { type JoinPolicy, TeamFields, teamNameValid } from "../../../teams/TeamFields";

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
    const invalid = !teamNameValid(trimmed);
    setInvalidName(invalid);
    if (invalid) return;
    if (await run(() => create({ competitionId: competition._id, name: trimmed, joinPolicy }))) {
      router.dismissTo("/team");
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-6 p-6"
      keyboardShouldPersistTaps="handled"
    >
      <TeamFields
        name={name}
        onChangeName={setName}
        joinPolicy={joinPolicy}
        onChangeJoinPolicy={setJoinPolicy}
      />
      <View className="gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: pending }}
          disabled={pending}
          onPress={() => void submit()}
          className="items-center rounded-lg bg-primary px-4 py-3"
        >
          <Text className="font-sans font-semibold text-primary-foreground">
            {m["teams.submit"]()}
          </Text>
        </Pressable>
        <InlineRefusal message={invalidName ? m["error.invalidName"]() : message} />
      </View>
    </ScrollView>
  );
}
