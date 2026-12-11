import { m } from "@urban-legends/i18n";
import type { ReactNode, Ref } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * A detail page in one column (docs/design/screens.md#detail-pages-one-column):
 * the title as the screen's heading with its status Badge and a meta line, then
 * headed sections. The one primary action, `footer`, is pinned under the
 * scrolling content above the safe area, so it comes after the content in
 * focus order; its label wraps and is never scale-capped.
 */
export function DetailScreen({
  title,
  badge,
  meta,
  footer,
  children,
  ref,
}: {
  title: string;
  badge?: ReactNode;
  meta?: string;
  footer?: ReactNode;
  children: ReactNode;
  ref?: Ref<ScrollView>;
}) {
  return (
    <View className="flex-1 bg-background">
      <ScrollView ref={ref} className="flex-1" contentContainerClassName="grow gap-8 p-6">
        <View className="gap-2">
          <Text role="heading" className="font-sans text-heading font-semibold text-foreground">
            {title}
          </Text>
          {badge}
          {meta !== undefined && (
            <Text className="font-sans text-body font-regular text-muted-foreground">{meta}</Text>
          )}
        </View>
        {children}
      </ScrollView>
      {footer !== undefined && <PinnedFooter>{footer}</PinnedFooter>}
    </View>
  );
}

function PinnedFooter({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="border-t border-border bg-background px-6 pt-3"
      style={{ paddingBottom: insets.bottom + 12 }}
    >
      {children}
    </View>
  );
}

/** One headed section of a detail page: Details, Roster, Evidence, History. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text role="heading" className="font-sans text-title font-semibold text-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}

/** One Details fact: its label and value, absent while the value is. */
export type Fact = [label: string, value: string | undefined];

/**
 * The Details section: a label/value list (docs/design/components.md#patterns)
 * whose facts are each one screen-reader stop, read "label, value". Facts with
 * no value are left out, and with none left there is no section.
 */
export function DetailsSection({ facts }: { facts: Fact[] }) {
  const shown = facts.flatMap(([label, value]) => (value === undefined ? [] : [{ label, value }]));
  if (shown.length === 0) return null;
  return (
    <Section title={m["detail.details"]()}>
      <View className="gap-4">{shown.map(FactRow)}</View>
    </Section>
  );
}

function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <View key={label} accessible aria-label={m["detail.fact"]({ label, value })} className="gap-1">
      <Text className="font-sans text-caption font-regular text-muted-foreground">{label}</Text>
      <Text className="font-sans text-body font-regular text-foreground">{value}</Text>
    </View>
  );
}

/** History: plain time-and-text rows, oldest first. */
export function History({ rows }: { rows: Array<{ at: string; text: string }> }) {
  if (rows.length === 0) return null;
  return (
    <Section title={m["detail.history"]()}>
      {rows.map(({ at, text }) => (
        <View key={`${at}-${text}`} className="flex-row flex-wrap gap-x-3">
          <Text className="font-sans text-body font-regular text-muted-foreground tabular-nums">
            {at}
          </Text>
          <Text className="shrink font-sans text-body font-regular text-foreground">{text}</Text>
        </View>
      ))}
    </Section>
  );
}
