import { m } from "@urban-legends/i18n";
import type { Ref } from "react";
import { Pressable, Text, TextInput, type TextInputProps, View } from "react-native";

const labelText = "font-sans text-body font-semibold text-foreground";
const quietText = "font-sans text-body font-regular text-muted-foreground";

// A limited Field counts only once the value is past this share of its limit.
const COUNT_FROM = 0.8;

/**
 * A labelled input with its hint, error and counter (docs/design/components.md#patterns).
 * The error and hint are read out with the input, error first, and shown under it.
 * There is no `maxLength`: going over `limit` is an ordinary error, given by the
 * caller. A form focuses the first invalid Field through `ref` on submit.
 */
export function Field({
  label,
  hint,
  error,
  limit,
  ref,
  multiline = false,
  ...input
}: {
  label: string;
  hint?: string;
  error?: string;
  limit?: number;
  ref?: Ref<TextInput>;
  value: string;
  onChangeText: (value: string) => void;
} & Pick<
  TextInputProps,
  | "multiline"
  | "placeholder"
  | "autoCapitalize"
  | "autoCorrect"
  | "autoComplete"
  | "keyboardType"
  | "secureTextEntry"
  | "textContentType"
  | "returnKeyType"
  | "onSubmitEditing"
  | "submitBehavior"
>) {
  const counted = limit !== undefined && input.value.length > limit * COUNT_FROM;
  const counter = counted ? m["common.counter"]({ count: input.value.length, limit }) : undefined;
  const described = [error, hint, counter].filter((part) => part !== undefined).join(" ");

  return (
    <View className="gap-1">
      <Text className={labelText}>{label}</Text>
      <TextInput
        ref={ref}
        aria-label={label}
        accessibilityHint={described === "" ? undefined : described}
        multiline={multiline}
        {...input}
        className={`min-h-12 rounded-lg border bg-background px-3 py-2 font-sans text-body font-regular text-foreground ${error === undefined ? "border-input" : "border-ring-danger"} ${multiline ? "max-h-48" : ""}`}
      />
      {error !== undefined && (
        <Text className="font-sans text-body font-regular text-destructive">{error}</Text>
      )}
      {hint !== undefined && <Text className={quietText}>{hint}</Text>}
      {counter !== undefined && <Text className={quietText}>{counter}</Text>}
    </View>
  );
}

/**
 * A Field-styled button that opens a picker or a Sheet: the Date and Time
 * pickers and list filters. Named by its label and value, and says whether
 * what it opens is open.
 */
export function FieldButton({
  ref,
  label,
  value,
  expanded,
  onPress,
}: {
  ref?: Ref<View>;
  label: string;
  value: string;
  expanded: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      ref={ref}
      role="button"
      aria-label={`${label}, ${value}`}
      aria-expanded={expanded}
      onPress={onPress}
      className={`min-h-12 gap-1 rounded-lg border bg-background px-3 py-2 ${expanded ? "border-primary" : "border-input"}`}
    >
      <Text className={quietText}>{label}</Text>
      <Text className="font-sans text-body font-regular text-foreground">{value}</Text>
    </Pressable>
  );
}
