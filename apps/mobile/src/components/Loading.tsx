import { m } from "@urban-legends/i18n";
import { type ReactNode, useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

// Most reads land within this; showing nothing until then saves a flash.
const QUIET_MS = 300;

/**
 * One quiet indicator where the content will be, after ~300ms of nothing
 * (docs/design/components.md#spinner--loading): full-screen by default, or in
 * place of one section of a scrolling screen with `section`. `children` words
 * the wait when "Loading…" says too little.
 */
export function Loading({
  children,
  section = false,
}: {
  children?: ReactNode;
  section?: boolean;
}) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShown(true), QUIET_MS);
    return () => clearTimeout(timer);
  }, []);

  const text = children ?? m["common.loading"]();
  return (
    <View className={section ? "py-2" : "flex-1 items-center justify-center bg-background p-6"}>
      {shown && (
        <View
          accessible
          role="progressbar"
          aria-label={typeof text === "string" ? text : undefined}
          className="flex-row items-center gap-2"
        >
          <ActivityIndicator colorClassName="accent-muted-foreground" />
          <Text className="shrink font-sans text-body font-regular text-muted-foreground">
            {text}
          </Text>
        </View>
      )}
    </View>
  );
}
