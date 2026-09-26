import type { ReactNode } from "react";
import { Text, View } from "react-native";

/** A full-screen title and body for a screen with nothing to show, with optional actions below. */
export function EmptyState({ title, body, actions }: { title: string; body: string; actions?: ReactNode }) {
  return (
    <View className="flex-1 justify-center gap-2 bg-background p-6">
      <Text accessibilityRole="header" className="font-heading text-2xl font-semibold text-foreground">
        {title}
      </Text>
      <Text className="font-sans text-muted-foreground">{body}</Text>
      {actions !== undefined && <View className="mt-4 gap-3">{actions}</View>}
    </View>
  );
}
