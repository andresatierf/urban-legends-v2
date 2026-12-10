import { type Href, Link } from "expo-router";
import { Pressable, Text } from "react-native";

/** A full-width action that navigates, for empty states and placeholders. */
export function LinkButton({ href, label }: { href: Href; label: string }) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        className="items-center rounded-lg border border-border bg-card px-4 py-3"
      >
        <Text className="font-sans font-semibold text-card-foreground">{label}</Text>
      </Pressable>
    </Link>
  );
}
