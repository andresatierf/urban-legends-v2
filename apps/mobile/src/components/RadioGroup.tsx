import { Pressable, Text, View } from "react-native";

type Option<Value extends string> = { value: Value; label: string; description?: string };

/**
 * A labelled set of real `radio`s (docs/design/accessibility-mobile.md): each a
 * 48pt row whose label is its name, the chosen one marked by a filled dot as
 * well as colour. The group itself is not a stop, so each radio stays its own.
 */
export function RadioGroup<Value extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <View role="radiogroup" aria-label={label}>
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-label={option.label}
            aria-checked={checked}
            accessibilityHint={option.description}
            onPress={() => onChange(option.value)}
            className="min-h-12 flex-row items-start gap-3 py-3 active:bg-accent"
          >
            <View
              className={`mt-0.5 size-5 items-center justify-center rounded-full border-2 ${checked ? "border-primary" : "border-input"}`}
            >
              {checked && <View className="size-2.5 rounded-full bg-primary" />}
            </View>
            <View className="flex-1 gap-1">
              <Text className="font-sans text-body font-regular text-foreground">
                {option.label}
              </Text>
              {option.description !== undefined && (
                <Text className="font-sans text-body font-regular text-muted-foreground">
                  {option.description}
                </Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
