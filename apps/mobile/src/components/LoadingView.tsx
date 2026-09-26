import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

/** A full-screen status line while something the screen needs is on its way. */
export function LoadingView({ children }: { children?: ReactNode }) {
  return (
    <View accessibilityLiveRegion="polite" className="flex-1 items-center justify-center bg-background p-6">
      <Text className="font-sans text-muted-foreground">{children ?? m["common.loading"]()}</Text>
    </View>
  );
}
