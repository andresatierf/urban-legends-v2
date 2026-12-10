import type { ReactNode, Ref } from "react";
import { type Href, Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

/**
 * The one row pattern for every list (docs/design/components.md#patterns): one
 * `link` stop at least 48pt tall whose `label` summarises the row, so the
 * screen reader reads it once and its parts are not separate stops. `actions`
 * (at most two, each named by the row's subject) sit below it as their own
 * stops. Every text wraps: nothing truncates at the largest font scale.
 */
export function ListRow({
  href,
  label,
  title,
  lead,
  meta,
  trailing,
  actions,
  ref,
}: {
  href: Href;
  label: string;
  title: string;
  lead?: ReactNode;
  meta?: ReactNode;
  trailing?: ReactNode;
  actions?: ReactNode;
  ref?: Ref<View>;
}) {
  return (
    <View className="border-b border-border">
      <Link href={href} asChild>
        <Pressable
          ref={ref}
          role="link"
          aria-label={label}
          className="min-h-12 flex-row items-start gap-3 py-3 active:bg-accent"
        >
          {lead}
          <View className="flex-1 gap-1">
            <Text className="font-sans text-body font-semibold text-foreground">{title}</Text>
            {meta}
          </View>
          {trailing}
        </Pressable>
      </Link>
      {actions !== undefined && <View className="flex-row flex-wrap gap-2 pb-3">{actions}</View>}
    </View>
  );
}

/** A list of rows: the `list` the screen reader counts, with the hairline above its first row. */
export function RowList({ children }: { children: ReactNode }) {
  return (
    <View role="list" className="border-t border-border">
      {children}
    </View>
  );
}
