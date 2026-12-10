import { Pressable, Text } from "react-native";

const LOOK = {
  primary: { box: "bg-primary", label: "text-primary-foreground" },
  outline: { box: "border border-border bg-card", label: "text-card-foreground" },
};

/** A button that writes, held disabled while its write is `pending` or it has nothing to send. */
export function ActionButton({
  label,
  onPress,
  pending = false,
  disabled = false,
  variant = "primary",
}: {
  label: string;
  onPress: () => void;
  pending?: boolean;
  disabled?: boolean;
  variant?: keyof typeof LOOK;
}) {
  const off = pending || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off }}
      disabled={off}
      onPress={onPress}
      className={`items-center rounded-lg px-4 py-3 ${LOOK[variant].box} ${off ? "opacity-50" : ""}`}
    >
      <Text className={`font-sans font-semibold ${LOOK[variant].label}`}>{label}</Text>
    </Pressable>
  );
}
