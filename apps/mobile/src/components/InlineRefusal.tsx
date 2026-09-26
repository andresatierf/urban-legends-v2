import { useCallback, useState } from "react";
import { Text } from "react-native";
import { refusalMessage } from "../session/refusal";

/**
 * Runs a control's write and keeps the refusal it ends in, for an <InlineRefusal>
 * beside that control. `run` resolves true once the write lands: callers change
 * local state only then, so nothing is shown before the backend has accepted it.
 */
export function useInlineRefusal() {
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);

  const run = useCallback(async (write: () => Promise<unknown>) => {
    setMessage(undefined);
    setPending(true);
    try {
      await write();
      return true;
    } catch (error) {
      setMessage(refusalMessage(error));
      return false;
    } finally {
      setPending(false);
    }
  }, []);

  return { message, pending, run };
}

/** A refusal under the control that caused it; nothing when there is none. */
export function InlineRefusal({ message }: { message: string | undefined }) {
  if (message === undefined) return null;
  return (
    <Text accessibilityLiveRegion="polite" className="font-sans text-destructive">
      {message}
    </Text>
  );
}
