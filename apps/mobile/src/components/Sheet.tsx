import { m } from "@urban-legends/i18n";
import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { focusAccessibility } from "../a11y/focus";
import { useReduceMotion } from "../a11y/motion";
import { Button } from "./Button";

// iOS needs the sheet padded above the keyboard; Android resizes the window itself.
const KEYBOARD_BEHAVIOR = Platform.OS === "ios" ? "padding" : undefined;

/**
 * A card over the bottom of the screen for a single decision or a dialog-sized
 * form (docs/design/components.md#overlays). It is an RN `Modal`, so the screen
 * reader stays inside it; its title takes focus on open, and focus goes back to
 * its `trigger` on close (docs/design/enforcement.md#mobile-on-device-pass). It scrolls within a
 * max height and rises with the keyboard. It slides, or fades under Reduce
 * Motion. The parent mounts it only while open, and `onClose` runs on Cancel,
 * the scrim and Android's back button. Cancel comes after `children`, and
 * before `actions`: a confirm sheet reads Cancel first, then its confirming
 * action (docs/design/accessibility-mobile.md).
 */
export function Sheet({
  title,
  trigger,
  onClose,
  children,
  actions,
}: {
  title: string;
  /** What opened the Sheet; screen-reader focus returns to it when the Sheet closes. */
  trigger?: RefObject<View | null>;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const titleRef = useRef<View>(null);
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    focusAccessibility(titleRef);
    return () => {
      if (trigger !== undefined) focusAccessibility(trigger);
    };
  }, [trigger]);

  return (
    <Modal
      visible
      transparent
      animationType={reduceMotion ? "fade" : "slide"}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView behavior={KEYBOARD_BEHAVIOR} className="flex-1 justify-end">
        <Pressable
          aria-hidden
          accessible={false}
          onPress={onClose}
          className="absolute inset-0 bg-scrim"
        />
        <View className="max-h-[90%] rounded-t-lg bg-background">
          <ScrollView
            contentContainerClassName="gap-4 p-6"
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
          >
            <View ref={titleRef} accessible role="heading">
              <Text className="font-sans text-title font-semibold text-foreground">{title}</Text>
            </View>
            {children}
            <Button variant="secondary" label={m["common.cancel"]()} onPress={onClose} />
            {actions}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
