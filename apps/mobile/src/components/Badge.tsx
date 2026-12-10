import { Text, View } from "react-native";

// docs/design/components.md#badge: a -subtle background with text in the status
// colour. Status only: markers that are not statuses are muted text.
const TONE = {
  neutral: { box: "bg-muted", label: "text-muted-foreground" },
  info: { box: "bg-info-subtle", label: "text-info" },
  warning: { box: "bg-warning-subtle", label: "text-warning" },
  success: { box: "bg-success-subtle", label: "text-success" },
  danger: { box: "bg-destructive-subtle", label: "text-destructive" },
} as const;

/**
 * Its tone: neutral nothing to do or finished, info waiting on someone else,
 * warning needs the viewer, success approved or live, danger rejected.
 */
export type BadgeTone = keyof typeof TONE;

/** The lifecycle status of the screen's subject or of a row. */
export function Badge({ tone, label }: { tone: BadgeTone; label: string }) {
  return (
    <View className={`self-start rounded-sm px-2 py-0.5 ${TONE[tone].box}`}>
      <Text className={`font-sans text-caption font-semibold ${TONE[tone].label}`}>{label}</Text>
    </View>
  );
}
