import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

/**
 * A status line while something is on its way: full-screen by default, or one
 * line in place of a section of a scrolling screen with `section`.
 */
export function LoadingView({
  children,
  section = false,
}: {
  children?: ReactNode;
  section?: boolean;
}) {
  return (
    <View
      accessibilityLiveRegion="polite"
      className={section ? "py-2" : "flex-1 items-center justify-center bg-background p-6"}
    >
      <Text className="font-sans font-regular text-muted-foreground">
        {children ?? m["common.loading"]()}
      </Text>
    </View>
  );
}
