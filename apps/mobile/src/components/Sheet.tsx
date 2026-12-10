import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";
import { Modal, Pressable, Text, View } from "react-native";

/**
 * A card over the bottom of the screen for a write that needs input first. The
 * parent mounts it only while open, and `onClose` runs on Cancel, the backdrop
 * and Android's back button.
 */
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable accessible={false} onPress={onClose} className="absolute inset-0 bg-black/40" />
        <View className="gap-4 rounded-t-lg bg-background p-6">
          <Text
            accessibilityRole="header"
            className="font-sans text-title font-semibold text-foreground"
          >
            {title}
          </Text>
          {children}
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            className="items-center rounded-lg border border-border bg-card px-4 py-3"
          >
            <Text className="font-sans font-semibold text-card-foreground">
              {m["common.cancel"]()}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
