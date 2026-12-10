import { m } from "@urban-legends/i18n";
import { type Href, router } from "expo-router";
import { Menu } from "lucide-react-native";
import { useRef, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { focusAccessibility } from "../a11y/focus";
import { useCompetition } from "../competition/SelectedCompetitionProvider";
import { useThemeColors } from "../theme/colors";

/**
 * The tab header's labelled Menu button and the drawer it opens
 * (docs/design/components.md#shell): a modal on `--scrim` holding what the tabs
 * don't, with a visible Close. It fades rather than slides, so it needs no
 * Reduce Motion variant, and closing hands focus back to the button.
 */
export function MenuDrawer() {
  const [open, setOpen] = useState(false);
  const button = useRef<View>(null);
  const colors = useThemeColors();

  const close = () => {
    setOpen(false);
    focusAccessibility(button);
  };

  return (
    <>
      <Pressable
        ref={button}
        role="button"
        aria-label={m["shell.menuButton"]()}
        aria-expanded={open}
        onPress={() => setOpen(true)}
        hitSlop={6}
        className="ml-2 flex-row items-center gap-2 rounded-lg p-2"
      >
        <Menu size={20} color={colors["--foreground"]} aria-hidden />
        <Text className="font-sans text-body font-semibold text-foreground">
          {m["shell.menuButton"]()}
        </Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        {open && <Drawer onClose={close} />}
      </Modal>
    </>
  );
}

const DESTINATIONS: [label: () => string, href: Href][] = [
  [() => m["shell.switchCompetition"](), "/switch-competition"],
  [() => m["shell.inbox"](), "/inbox"],
  [() => m["shell.profile"](), "/profile"],
  [() => m["shell.settings"](), "/settings"],
];

function Drawer({ onClose }: { onClose: () => void }) {
  const competition = useCompetition();
  const insets = useSafeAreaInsets();

  const go = (href: Href) => {
    onClose();
    router.push(href);
  };

  return (
    <View className="flex-1 flex-row">
      <View
        className="w-4/5 max-w-80 bg-background"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <ScrollView contentContainerClassName="gap-4 p-4">
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            <Text
              role="heading"
              className="shrink font-sans text-title font-semibold text-foreground"
            >
              {m["shell.menuButton"]()}
            </Text>
            <Pressable
              role="button"
              onPress={onClose}
              className="min-h-12 items-center justify-center rounded-lg px-4"
            >
              <Text className="font-sans text-body font-semibold text-foreground">
                {m["common.close"]()}
              </Text>
            </Pressable>
          </View>
          <Text className="font-sans text-body font-regular text-muted-foreground">
            {competition.name}
          </Text>
          <View>
            {DESTINATIONS.map(([label, href]) => (
              <Pressable
                key={String(href)}
                role="link"
                onPress={() => go(href)}
                className="min-h-12 justify-center rounded-lg px-2"
              >
                <Text className="font-sans text-body font-regular text-foreground">{label()}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
      <Pressable accessible={false} onPress={onClose} className="flex-1 bg-scrim" />
    </View>
  );
}
