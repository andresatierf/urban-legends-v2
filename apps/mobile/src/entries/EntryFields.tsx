import DateTimePicker from "@react-native-community/datetimepicker";
import type { DeletedUser } from "@urban-legends/domain";
import { ENTRY_DESCRIPTION_MAX } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { useState } from "react";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import { UserIdentity } from "../components/UserIdentity";

/** What Record Entry and Edit Entry ask for besides the roster and Evidence. */
export type EntryDraft = { tier: string; occurredAt: number; description: string };

/** The client's check of a description; the server trims and checks it again. */
export function entryDescriptionValid(description: string) {
  return description.trim().length <= ENTRY_DESCRIPTION_MAX;
}

const fieldLabel = "font-sans font-medium text-foreground";

/**
 * An Entry's Tier, when it happened and its description, shared by Record Entry
 * and Edit Entry. The day and time are picked as wall time in the Competition's
 * zone: the picker runs in `timeZone` and hands back the instant, so the device's
 * own zone never enters into it. The zone is named under the fields.
 */
export function EntryFields({
  tiers,
  timeZone,
  value,
  onChange,
}: {
  tiers: { key: string; label: string }[];
  timeZone: string;
  value: EntryDraft;
  onChange: (draft: EntryDraft) => void;
}) {
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const set = (fields: Partial<EntryDraft>) => onChange({ ...value, ...fields });
  const shown = {
    date: new Intl.DateTimeFormat(getLocale(), { dateStyle: "medium", timeZone }).format(value.occurredAt),
    time: new Intl.DateTimeFormat(getLocale(), { timeStyle: "short", timeZone }).format(value.occurredAt),
  };
  // Android's picker is a dialog that closes itself on a choice; iOS's stays
  // inline under the field until Done.
  const closesOnChoice = Platform.OS === "android";

  const whenButton = (mode: "date" | "time") => {
    const label = mode === "date" ? m["entries.date"]() : m["entries.time"]();
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${shown[mode]}`}
        onPress={() => setPicking(picking === mode ? null : mode)}
        className={`flex-1 gap-1 rounded-md border bg-card px-4 py-3 ${picking === mode ? "border-primary" : "border-border"}`}
      >
        <Text className="font-sans text-sm text-muted-foreground">{label}</Text>
        <Text className="font-sans text-card-foreground">{shown[mode]}</Text>
      </Pressable>
    );
  };

  return (
    <>
      <View accessibilityRole="radiogroup" className="gap-2">
        <Text className={fieldLabel}>{m["entries.tier"]()}</Text>
        {tiers.map((tier) => {
          const checked = value.tier === tier.key;
          return (
            <Pressable
              key={tier.key}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              onPress={() => set({ tier: tier.key })}
              className={`rounded-md border bg-card px-4 py-3 ${checked ? "border-primary" : "border-border"}`}
            >
              <Text className="font-sans font-medium text-card-foreground">{tier.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View className="gap-2">
        <Text className={fieldLabel}>{m["entries.occurredAt"]()}</Text>
        <View className="flex-row gap-2">
          {whenButton("date")}
          {whenButton("time")}
        </View>
        {picking !== null && (
          <View className="gap-2">
            <DateTimePicker
              mode={picking}
              display={closesOnChoice ? "default" : picking === "date" ? "inline" : "spinner"}
              value={new Date(value.occurredAt)}
              timeZoneName={timeZone}
              maximumDate={new Date()}
              onValueChange={(_event, date) => {
                set({ occurredAt: date.getTime() });
                if (closesOnChoice) setPicking(null);
              }}
              onDismiss={() => setPicking(null)}
            />
            {!closesOnChoice && (
              <Pressable
                accessibilityRole="button"
                onPress={() => setPicking(null)}
                className="items-center rounded-md border border-border bg-card px-4 py-3"
              >
                <Text className="font-sans font-medium text-card-foreground">{m["entries.done"]()}</Text>
              </Pressable>
            )}
          </View>
        )}
        <Text className="font-sans text-sm text-muted-foreground">{m["competition.timesIn"]({ timezone: timeZone })}</Text>
      </View>

      <View className="gap-2">
        <Text className={fieldLabel}>{m["entries.description"]()}</Text>
        <TextInput
          accessibilityLabel={m["entries.description"]()}
          value={value.description}
          onChangeText={(description) => set({ description })}
          multiline
          className="min-h-20 rounded-md border border-input bg-background px-3 py-2 font-sans text-foreground"
        />
      </View>
    </>
  );
}

type Teammate = { userId: string; user: DeletedUser | { displayName: string; imageUrl?: string | undefined } };

/**
 * Who took part, from the live Team: the viewer first and fixed, then a
 * checkbox per teammate in roster order. `value` is the teammates picked.
 * Edit Entry passes no viewer and its own `label`, for the Teammates not yet
 * on the roster.
 */
export function RosterPicker({
  team,
  viewerId,
  value,
  onChange,
  label = m["entries.whoTookPart"](),
}: {
  team: Teammate[];
  viewerId?: string;
  value: string[];
  onChange: (userIds: string[]) => void;
  label?: string;
}) {
  const viewer = team.find((member) => member.userId === viewerId);
  const teammates = team.filter((member) => member.userId !== viewerId);

  const row = (member: Teammate, checked: boolean, disabled: boolean, name: string) => (
    <Pressable
      key={member.userId}
      accessibilityRole="checkbox"
      accessibilityLabel={name}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() =>
        onChange(checked ? value.filter((id) => id !== member.userId) : [...value, member.userId])
      }
      className={`flex-row items-center justify-between rounded-md border bg-card px-4 py-3 ${checked ? "border-primary" : "border-border"}`}
    >
      <UserIdentity user={member.user} variant="avatar" />
      <Text className="flex-1 px-3 font-sans text-card-foreground">{name}</Text>
      <Text className="font-sans text-primary">{checked ? "✓" : ""}</Text>
    </Pressable>
  );

  return (
    <View className="gap-2">
      <Text className={fieldLabel}>{label}</Text>
      {viewer !== undefined && row(viewer, true, true, m["entries.you"]({ name: displayName(viewer.user) }))}
      {teammates.map((member) => row(member, value.includes(member.userId), false, displayName(member.user)))}
    </View>
  );
}

export function displayName(user: Teammate["user"]): string {
  return "deleted" in user ? m["user.deleted"]() : user.displayName;
}
