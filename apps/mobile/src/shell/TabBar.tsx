import { m } from "@urban-legends/i18n";
import { CommonActions } from "expo-router/react-navigation";
import type { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Platform, Pressable, Text, View } from "react-native";

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

// Tab labels may cap their scale, paired with the Large Content Viewer
// (docs/design/accessibility-mobile.md#largest-font-scale).
const LABEL_SCALE_CAP = 1.5;

/**
 * The mobile tab bar (docs/design/components.md#shell): labels only, equal widths,
 * at least 48pt, labels that wrap (PT runs to two lines), token tints, and the
 * active tab marked by weight and a top indicator as well as colour. Only the
 * routes in `shown` get a tab; the rest stay reachable by link.
 */
export function TabBar({
  state,
  descriptors,
  navigation,
  insets,
  shown,
}: TabBarProps & { shown: readonly string[] }) {
  const routes = state.routes.filter((route) => shown.includes(route.name));

  return (
    <View
      role="tablist"
      className="flex-row border-t border-border bg-background"
      style={{ paddingBottom: insets.bottom }}
    >
      {routes.map((route, index) => {
        const focused = state.routes[state.index]?.key === route.key;
        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented)
            navigation.dispatch({ ...CommonActions.navigate(route), target: state.key });
        };
        return (
          <Tab
            key={route.key}
            label={descriptors[route.key]?.options.title ?? route.name}
            position={index + 1}
            count={routes.length}
            focused={focused}
            onPress={onPress}
          />
        );
      })}
    </View>
  );
}

// VoiceOver doesn't voice the `tab` role, so iOS names a tab's position the way React
// Navigation does, "Home, tab, 1 of 5", on a button, with `selected` from aria-selected.
const tabRole = (label: string, position: number, count: number) =>
  Platform.OS === "ios"
    ? ({
        role: "button",
        "aria-label": m["shell.tabPosition"]({ label, position, count }),
      } as const)
    : ({ role: "tab" } as const);

const LOOK = {
  active: { indicator: "bg-primary", label: "font-semibold text-primary" },
  inactive: { indicator: "", label: "font-regular text-muted-foreground" },
};

function Tab({
  label,
  position,
  count,
  focused,
  onPress,
}: {
  label: string;
  position: number;
  count: number;
  focused: boolean;
  onPress: () => void;
}) {
  const look = LOOK[focused ? "active" : "inactive"];
  return (
    <Pressable
      {...tabRole(label, position, count)}
      aria-selected={focused}
      accessibilityShowsLargeContentViewer
      accessibilityLargeContentTitle={label}
      onPress={onPress}
      className="min-h-12 flex-1 items-center justify-center px-1 py-2"
    >
      <View className={`absolute inset-x-2 top-0 h-0.5 rounded-full ${look.indicator}`} />
      <Text
        maxFontSizeMultiplier={LABEL_SCALE_CAP}
        className={`text-center font-sans text-caption ${look.label}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
