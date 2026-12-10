import { useCallback, useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { focusAccessibility } from "../a11y/focus";
import { refusalMessage } from "../session/refusal";

/**
 * Runs a control's write and keeps the refusal it ends in, for an <InlineAlert>
 * beside that control. `run` resolves true once the write lands: callers change
 * local state only then, so nothing is shown before the backend has accepted it.
 * `describe` words the refusal, `refusalMessage` unless given.
 */
export function useInlineRefusal(describe: (error: unknown) => string = refusalMessage) {
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);

  const run = useCallback(
    async (write: () => Promise<unknown>) => {
      setMessage(undefined);
      setPending(true);
      try {
        await write();
        return true;
      } catch (error) {
        setMessage(describe(error));
        return false;
      } finally {
        setPending(false);
      }
    },
    [describe],
  );

  return { message, pending, run };
}

const TONE = {
  danger: { box: "bg-destructive-subtle", label: "text-destructive" },
  warning: { box: "bg-warning-subtle", label: "text-warning" },
  info: { box: "bg-info-subtle", label: "text-info" },
  success: { box: "bg-success-subtle", label: "text-success" },
} as const;

/**
 * A form-level, query or action refusal: what happened and what to do, on its
 * tone's -subtle background (docs/design/components.md#patterns). It appears as
 * the result of an action, so it takes the screen reader's focus; nothing when
 * there is no message.
 */
export function InlineAlert({
  message,
  tone = "danger",
}: {
  message: string | undefined;
  tone?: keyof typeof TONE;
}) {
  const ref = useRef<View>(null);
  useEffect(() => {
    if (message !== undefined) focusAccessibility(ref);
  }, [message]);

  if (message === undefined) return null;
  return (
    <View ref={ref} accessible role="alert" className={`rounded-lg px-4 py-3 ${TONE[tone].box}`}>
      <Text className={`font-sans text-body font-regular ${TONE[tone].label}`}>{message}</Text>
    </View>
  );
}
