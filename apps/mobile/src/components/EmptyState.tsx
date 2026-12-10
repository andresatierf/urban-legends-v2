import type { ReactNode } from "react";
import { Text, View } from "react-native";

/**
 * A title and body for something with nothing to show, with optional actions
 * below: full-screen by default, or sized to one section of a scrolling screen
 * with `section`.
 */
export function EmptyState({
  title,
  body,
  actions,
  section = false,
}: {
  title: string;
  body: string;
  actions?: ReactNode;
  section?: boolean;
}) {
  if (section) {
    return (
      <View className="gap-1">
        <Text className="font-sans font-semibold text-foreground">{title}</Text>
        <Text className="font-sans font-regular text-muted-foreground">{body}</Text>
        {actions !== undefined && <View className="mt-2 gap-3">{actions}</View>}
      </View>
    );
  }
  return (
    <View className="flex-1 justify-center gap-2 bg-background p-6">
      <Text
        accessibilityRole="header"
        className="font-sans text-heading font-semibold text-foreground"
      >
        {title}
      </Text>
      <Text className="font-sans font-regular text-muted-foreground">{body}</Text>
      {actions !== undefined && <View className="mt-4 gap-3">{actions}</View>}
    </View>
  );
}
