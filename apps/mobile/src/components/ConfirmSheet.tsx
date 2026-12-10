import { Text } from "react-native";
import { ActionButton } from "./ActionButton";
import { InlineRefusal, useInlineRefusal } from "./InlineRefusal";
import { Sheet } from "./Sheet";

/**
 * A Sheet that asks before a write. It closes only once the write lands; a
 * refusal stays under the confirm button, inside the sheet, worded by
 * `describeRefusal` when given.
 */
export function ConfirmSheet({
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
  describeRefusal,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => Promise<unknown>;
  onClose: () => void;
  describeRefusal?: (error: unknown) => string;
}) {
  const { message, pending, run } = useInlineRefusal(describeRefusal);

  const confirm = async () => {
    if (await run(onConfirm)) onClose();
  };

  return (
    <Sheet title={title} onClose={onClose}>
      <Text className="font-sans font-regular text-foreground">{body}</Text>
      <ActionButton label={confirmLabel} pending={pending} onPress={() => void confirm()} />
      <InlineRefusal message={message} />
    </Sheet>
  );
}
