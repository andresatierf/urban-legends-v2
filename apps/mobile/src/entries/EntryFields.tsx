import DateTimePicker from "@react-native-community/datetimepicker";
import type { DeletedUser } from "@urban-legends/domain";
import { ENTRY_DESCRIPTION_MAX } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { type RefObject, useState } from "react";
import { Platform, Text, type TextInput, View } from "react-native";
import { Button } from "../components/Button";
import { Checkbox, RadioGroup } from "../components/Choice";
import { Field, FieldButton } from "../components/Field";
import { UserIdentity } from "../components/UserIdentity";
import { FormSection } from "../forms/Form";

/** What Record Entry and Edit Entry ask for besides the roster and Evidence. */
export type EntryDraft = { tier: string; occurredAt: number; description: string };

/** The client's check of a description; the server trims and checks it again. */
function entryDescriptionValid(description: string) {
  return description.trim().length <= ENTRY_DESCRIPTION_MAX;
}

/** The client's refusal of a description, for its Field: too long, or nothing wrong. */
export function descriptionError(description: string): string | undefined {
  return entryDescriptionValid(description)
    ? undefined
    : m["entry.descriptionTooLong"]({ max: ENTRY_DESCRIPTION_MAX });
}

/**
 * An Entry's **What** (Tier and description) and **When** sections, shared by
 * Record Entry and Edit Entry. The day and time are picked as wall time in the
 * Competition's zone: the picker runs in `timeZone` and hands back the instant,
 * so the device's own zone never enters into it. The zone is named under the
 * fields. A description the client refuses is its Field's `descriptionError`;
 * the form focuses it through `descriptionRef`.
 */
export function EntryFields({
  tiers,
  timeZone,
  value,
  onChange,
  descriptionError: error,
  descriptionRef,
}: {
  tiers: { key: string; label: string }[];
  timeZone: string;
  value: EntryDraft;
  onChange: (draft: EntryDraft) => void;
  descriptionError: string | undefined;
  descriptionRef: RefObject<TextInput | null>;
}) {
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const set = (fields: Partial<EntryDraft>) => onChange({ ...value, ...fields });
  const shown = {
    date: new Intl.DateTimeFormat(getLocale(), { dateStyle: "medium", timeZone }).format(
      value.occurredAt,
    ),
    time: new Intl.DateTimeFormat(getLocale(), { timeStyle: "short", timeZone }).format(
      value.occurredAt,
    ),
  };
  const whenButton = (mode: "date" | "time") => (
    <View className="min-w-36 flex-1">
      <FieldButton
        label={mode === "date" ? m["entry.date"]() : m["entry.time"]()}
        value={shown[mode]}
        expanded={picking === mode}
        onPress={() => setPicking(picking === mode ? null : mode)}
      />
    </View>
  );

  return (
    <>
      <FormSection title={m["form.what"]()} reason={m["entry.whatReason"]()}>
        <RadioGroup
          label={m["entry.tier"]()}
          options={tiers.map((tier) => ({ value: tier.key, label: tier.label }))}
          value={value.tier}
          onChange={(tier) => set({ tier })}
        />
        <Field
          ref={descriptionRef}
          label={m["entry.description"]()}
          limit={ENTRY_DESCRIPTION_MAX}
          error={error}
          value={value.description}
          onChangeText={(description) => set({ description })}
          multiline
        />
      </FormSection>

      <FormSection title={m["form.when"]()} reason={m["entry.whenReason"]()}>
        <View className="flex-row flex-wrap gap-2">
          {whenButton("date")}
          {whenButton("time")}
        </View>
        {picking !== null && (
          <WhenPicker
            mode={picking}
            occurredAt={value.occurredAt}
            timeZone={timeZone}
            onChange={(occurredAt) => set({ occurredAt })}
            onClose={() => setPicking(null)}
          />
        )}
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["competition.timesIn"]({ timezone: timeZone })}
        </Text>
      </FormSection>
    </>
  );
}

// The open date or time picker, in the Competition's zone. Android's picker is a
// dialog that closes itself on a choice; iOS's stays inline under the field until Done.
function WhenPicker({
  mode,
  occurredAt,
  timeZone,
  onChange,
  onClose,
}: {
  mode: "date" | "time";
  occurredAt: number;
  timeZone: string;
  onChange: (occurredAt: number) => void;
  onClose: () => void;
}) {
  const closesOnChoice = Platform.OS === "android";
  // Nothing can have happened later than the moment the picker opened.
  const [latest] = useState(() => new Date());

  return (
    <View className="gap-2">
      <DateTimePicker
        mode={mode}
        display={closesOnChoice ? "default" : mode === "date" ? "inline" : "spinner"}
        value={new Date(occurredAt)}
        timeZoneName={timeZone}
        maximumDate={latest}
        onValueChange={(_event, date) => {
          onChange(date.getTime());
          if (closesOnChoice) onClose();
        }}
        onDismiss={onClose}
      />
      {!closesOnChoice && (
        <Button variant="secondary" label={m["entry.done"]()} onPress={onClose} />
      )}
    </View>
  );
}

type Teammate = {
  userId: string;
  user: DeletedUser | { displayName: string; imageUrl?: string | undefined };
};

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
  label = m["entry.whoTookPart"](),
}: {
  team: Teammate[];
  viewerId?: string;
  value: string[];
  onChange: (userIds: string[]) => void;
  label?: string;
}) {
  const viewer = team.find((member) => member.userId === viewerId);
  const teammates = team.filter((member) => member.userId !== viewerId);

  const toggle = (userId: string, checked: boolean) =>
    onChange(checked ? value.filter((id) => id !== userId) : [...value, userId]);

  return (
    <View className="gap-1">
      <Text className="font-sans text-body font-semibold text-foreground">{label}</Text>
      {viewer !== undefined && (
        <Checkbox
          label={m["entry.you"]({ name: displayName(viewer.user) })}
          checked
          lead={<UserIdentity user={viewer.user} variant="avatar" />}
          disabledReason={m["entry.youAlwaysTakePart"]()}
          onPress={() => {}}
        />
      )}
      {teammates.map((member) => {
        const checked = value.includes(member.userId);
        return (
          <Checkbox
            key={member.userId}
            label={displayName(member.user)}
            checked={checked}
            lead={<UserIdentity user={member.user} variant="avatar" />}
            onPress={() => toggle(member.userId, checked)}
          />
        );
      })}
    </View>
  );
}

export function displayName(user: Teammate["user"]): string {
  return "deleted" in user ? m["user.deleted"]() : user.displayName;
}
