import type { ReactNode, Ref } from "react";
import { Pressable, Text, View } from "react-native";

// docs/design/components.md#mobile-choices: real `radio` and `checkbox` roles, a
// labelled `radiogroup`, and a mark that isn't colour alone (a filled dot, a ✓).
// Each option is a 48pt row whose label wraps; whitespace separates options.

const labelText = "font-sans text-body font-semibold text-foreground";
const quietText = "font-sans text-body font-regular text-muted-foreground";
const optionRow = "min-h-12 flex-row items-center gap-3 py-2";

// Pressable ignores presses while `aria-disabled`; this keeps them from bubbling.
const inertPress = () => {};

type Option<T extends string> = { value: T; label: string; description?: string };

/**
 * One choice out of `options`, as radios in a radiogroup named by `label`. A
 * write in flight passes `pending`: every radio is natively disabled and busy
 * until it lands. `error` sits under the group, as a Field's does. On a screen
 * of settings, `heading` shows the label as the section's heading. `before`
 * goes between the label and the options (a search that filters them).
 */
export function RadioGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  pending = false,
  error,
  heading = false,
  hideLabel = false,
  before,
  children,
}: {
  label: string;
  heading?: boolean;
  /** The group is named by what holds it (a Sheet's title): `label` names it but is not shown. */
  hideLabel?: boolean;
  before?: ReactNode;
  options: Option<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  pending?: boolean;
  error?: string;
  children?: ReactNode;
}) {
  return (
    <View role="radiogroup" aria-label={label} className="gap-1">
      {hideLabel ? null : heading ? (
        <Text role="heading" className="font-sans text-title font-semibold text-foreground">
          {label}
        </Text>
      ) : (
        <Text className={labelText}>{label}</Text>
      )}
      {before}
      {options.map((option) => (
        <Radio
          key={option.value}
          option={option}
          checked={option.value === value}
          pending={pending}
          onPress={() => onChange(option.value)}
        />
      ))}
      {error !== undefined && (
        <Text className="font-sans text-body font-regular text-destructive">{error}</Text>
      )}
      {children}
    </View>
  );
}

function Radio<T extends string>({
  option,
  checked,
  pending,
  onPress,
}: {
  option: Option<T>;
  checked: boolean;
  pending: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      role="radio"
      aria-label={option.label}
      aria-checked={checked}
      aria-busy={pending}
      accessibilityHint={option.description}
      disabled={pending}
      onPress={onPress}
      className={optionRow}
    >
      <RadioMark checked={checked} />
      <OptionText label={option.label} lines={[option.description]} />
    </Pressable>
  );
}

// A filled dot in a ring when checked; an empty ring otherwise.
function RadioMark({ checked }: { checked: boolean }) {
  return (
    <View
      className={`size-5 items-center justify-center rounded-full border-2 ${checked ? "border-primary" : "border-input"}`}
    >
      {checked && <View className="size-2.5 rounded-full bg-primary" />}
    </View>
  );
}

// A ✓ on a filled box when checked; an empty box otherwise. Dimmed while inert.
function CheckMark({ checked, inert }: { checked: boolean; inert: boolean }) {
  const look = checked ? "border-primary bg-primary" : "border-input";
  return (
    <View
      className={`size-5 items-center justify-center rounded-sm border-2 ${look} ${inert ? "opacity-60" : ""}`}
    >
      {checked && (
        <Text className="font-sans text-caption font-semibold text-primary-foreground">✓</Text>
      )}
    </View>
  );
}

// An option's label, then its quiet lines (a description, a meta line, a reason), wrapping.
function OptionText({ label, lines }: { label: string; lines: (string | undefined)[] }) {
  return (
    <View className="flex-1 gap-1">
      <Text className="font-sans text-body font-regular text-foreground">{label}</Text>
      {lines
        .filter((line) => line !== undefined)
        .map((line) => (
          <Text key={line} className={quietText}>
            {line}
          </Text>
        ))}
    </View>
  );
}

/**
 * One checkbox row, named by `label` and its `meta` line. `lead` goes before
 * the text, hidden from the screen reader, which reads the name.
 * `disabledReason` keeps it reachable but inert, with the reason as its hint
 * and under the row.
 */
export function Checkbox({
  label,
  checked,
  onPress,
  lead,
  meta,
  disabledReason,
  ref,
}: {
  label: string;
  checked: boolean;
  onPress: () => void;
  ref?: Ref<View>;
  lead?: ReactNode;
  meta?: string;
  disabledReason?: string;
}) {
  const inert = disabledReason !== undefined;
  return (
    <Pressable
      ref={ref}
      role="checkbox"
      aria-label={[label, meta].filter((part) => part !== undefined).join(", ")}
      aria-checked={checked}
      aria-disabled={inert}
      accessibilityHint={disabledReason}
      onPress={inert ? inertPress : onPress}
      className={optionRow}
    >
      <CheckMark checked={checked} inert={inert} />
      {lead !== undefined && <View aria-hidden>{lead}</View>}
      <OptionText label={label} lines={[meta, disabledReason]} />
    </Pressable>
  );
}
