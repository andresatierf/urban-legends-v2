import { useCallback, useState } from "react";
import { Text } from "react-native";
import { refusalMessage } from "../session/refusal";

/**
 * Runs a control's write and keeps the refusal it ends in, for an <InlineRefusal>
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

/** A refusal under the control that caused it; nothing when there is none. */
export function InlineRefusal({ message }: { message: string | undefined }) {
  if (message === undefined) return null;
  return (
    <Text accessibilityLiveRegion="polite" className="font-sans font-regular text-destructive">
      {message}
    </Text>
  );
}
