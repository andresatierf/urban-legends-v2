import { m } from "@urban-legends/i18n";
import { useRouter } from "expo-router";
import { type ReactNode, type RefObject, useState } from "react";
import { Pressable, ScrollView, Text, type TextInput, View } from "react-native";
import { focusAccessibility } from "../a11y/focus";
import { Button } from "../components/Button";
import { InlineAlert } from "../components/InlineAlert";

// docs/design/screens.md#forms-sections-with-side-labels-short-forms-in-a-dialog:
// on mobile a page form is a modal screen of stacked sections, each a heading and
// a one-line reason, with the actions at the end.

/** A page form's scrolling body; the focused input and the actions stay above the keyboard. */
export function FormScreen({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-8 p-6"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  );
}

/** One named section of a page form: its heading, why it is asked, then its Fields. */
export function FormSection({
  title,
  reason,
  children,
}: {
  title: string;
  reason: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-4">
      <View className="gap-1">
        <Text role="heading" className="font-sans text-title font-semibold text-foreground">
          {title}
        </Text>
        <Text className="font-sans text-body font-regular text-muted-foreground">{reason}</Text>
      </View>
      {children}
    </View>
  );
}

/**
 * A form's end: the server's refusal (which takes focus), the `default` submit,
 * then a `secondary` Cancel that leaves the form. Submit is never disabled for
 * validation, only natively while its write is `pending`.
 */
export function FormActions({
  submitLabel,
  onSubmit,
  pending,
  refusal,
  onCancel,
}: {
  submitLabel: string;
  onSubmit: () => void;
  pending: boolean;
  refusal: string | undefined;
  onCancel?: () => void;
}) {
  const router = useRouter();
  return (
    <View className="gap-3">
      <InlineAlert message={refusal} />
      <Button label={submitLabel} pending={pending} onPress={onSubmit} />
      <Button
        variant="secondary"
        label={m["common.cancel"]()}
        onPress={onCancel ?? (() => router.back())}
      />
    </View>
  );
}

/**
 * Moves focus to the first invalid Field on submit: the keyboard onto a text
 * input, the screen reader onto anything else (a choice group, the Evidence).
 * `targets` pairs each Field's error with its ref, in the form's order. True
 * when one was invalid, so the submit stops there.
 */
export function focusFirstInvalid(
  targets: [error: string | undefined, ref: RefObject<TextInput | View | null>][],
): boolean {
  const invalid = targets.find(([error]) => error !== undefined);
  const node = invalid?.[1].current ?? null;
  if (node !== null) focusNode(node);
  return invalid !== undefined;
}

function focusNode(node: TextInput | View) {
  if ("isFocused" in node) node.focus();
  else focusAccessibility({ current: node });
}

// A line of body text is about 24pt tall; the slop brings the target to 48.
const SLOP = { top: 12, bottom: 12, left: 12, right: 12 };

/**
 * The visible, named Cancel at the top left of a modal form screen
 * (docs/design/accessibility-mobile.md#modals-sheets-and-the-keyboard), so a
 * swipe is never the only way out.
 */
export function HeaderCancel() {
  const router = useRouter();
  return (
    <Pressable
      role="button"
      aria-label={m["common.cancel"]()}
      hitSlop={SLOP}
      onPress={() => router.back()}
    >
      <Text className="font-sans text-body font-semibold text-primary">{m["common.cancel"]()}</Text>
    </Pressable>
  );
}

/**
 * True once `allowed` has been true: a form that was up stays up, so a write
 * someone else made meanwhile (a claim, a review) is refused inline rather
 * than swapping the form out from under the Player.
 */
export function useStaysOpen(allowed: boolean | undefined): boolean {
  const [opened, setOpened] = useState(false);
  if (allowed === true && !opened) setOpened(true);
  return opened || allowed === true;
}
