import { Pressable, Text } from "react-native";

/** A paged list's "Show more", there only while the read has more rows. */
export function ShowMore({
  hasMore,
  label,
  onPress,
}: {
  hasMore: boolean | undefined;
  label: string;
  onPress: () => void;
}) {
  if (hasMore !== true) return null;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="items-center rounded-lg border border-border px-4 py-3"
    >
      <Text className="font-sans font-semibold text-foreground">{label}</Text>
    </Pressable>
  );
}
