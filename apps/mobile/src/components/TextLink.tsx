import { Pressable, Text } from "react-native";

// A line of body text is about 24pt tall; the slop brings the target to 48.
const SLOP = { top: 12, bottom: 12 };

/**
 * A standalone link in `--primary`, underlined (docs/design/components.md#textlink).
 * `hint` says where it goes when that is out of the app ("Opens in your browser").
 */
export function TextLink({
  label,
  hint,
  onPress,
}: {
  label: string;
  hint?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      role="link"
      aria-label={label}
      accessibilityHint={hint}
      hitSlop={SLOP}
      onPress={onPress}
      className="self-start"
    >
      <Text className="font-sans text-body font-semibold text-primary underline">{label}</Text>
    </Pressable>
  );
}
