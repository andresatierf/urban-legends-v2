import type { ReactNode, Ref } from "react";
import { type Href, Link } from "expo-router";
import { type LayoutChangeEvent, Pressable, Text, View } from "react-native";

/**
 * Where the row goes: an `href`, or an `onPress` for a row that acts before it
 * navigates (an Inbox row marks itself read, a Competition row selects it).
 * `onOpen` is told when a row with an `href` is followed.
 */
type RowTarget =
  | { href: Href; onOpen?: () => void; onPress?: never }
  | { href?: never; onOpen?: never; onPress: () => void };

/**
 * The one row pattern for every list (docs/design/components.md#patterns): one
 * `link` stop at least 48pt tall whose `label` summarises the row, so the
 * screen reader reads it once and its parts are not separate stops. `actions`
 * (at most two, each named by the row's subject) sit below it as their own
 * stops. Every text wraps: nothing truncates at the largest font scale. A
 * `selected` row (the current Competition, a highlighted invite) is tinted and
 * says so to the screen reader.
 */
export function ListRow({
  label,
  title,
  lead,
  meta,
  trailing,
  actions,
  selected = false,
  onLayout,
  ref,
  ...target
}: RowTarget & {
  label: string;
  title: string;
  lead?: ReactNode;
  meta?: ReactNode;
  trailing?: ReactNode;
  actions?: ReactNode;
  selected?: boolean;
  /** The row's offset in its list once laid out, for a screen that scrolls to it. */
  onLayout?: (y: number) => void;
  ref?: Ref<View>;
}) {
  const row = (
    <RowPress ref={ref} label={label} selected={selected} onPress={target.onPress}>
      {lead}
      <View className="flex-1 gap-1">
        <Text className="font-sans text-body font-semibold text-foreground">{title}</Text>
        {meta}
      </View>
      {trailing}
    </RowPress>
  );
  return (
    <View
      onLayout={layoutY(onLayout)}
      className={`border-b border-border ${selected ? "bg-accent px-2" : ""}`}
    >
      {target.href === undefined ? (
        row
      ) : (
        <Link href={target.href} onPress={target.onOpen} asChild>
          {row}
        </Link>
      )}
      <RowActions>{actions}</RowActions>
    </View>
  );
}

// The row's one link stop. A linked row takes its press from the Link around it.
function RowPress({
  label,
  selected,
  onPress,
  ref,
  children,
}: {
  label: string;
  selected: boolean;
  onPress: (() => void) | undefined;
  ref?: Ref<View>;
  children: ReactNode;
}) {
  return (
    <Pressable
      ref={ref}
      role="link"
      aria-label={label}
      aria-selected={selected || undefined}
      {...(onPress !== undefined && { onPress })}
      className="min-h-12 flex-row items-start gap-3 py-3 active:bg-accent"
    >
      {children}
    </Pressable>
  );
}

function RowActions({ children }: { children: ReactNode }) {
  if (children === undefined) return null;
  return <View className="flex-row flex-wrap gap-2 pb-3">{children}</View>;
}

function layoutY(onLayout: ((y: number) => void) | undefined) {
  if (onLayout === undefined) return undefined;
  return (event: LayoutChangeEvent) => onLayout(event.nativeEvent.layout.y);
}

/** A list of rows: the `list` the screen reader counts, with the hairline above its first row. */
export function RowList({ children }: { children: ReactNode }) {
  return (
    <View role="list" className="border-t border-border">
      {children}
    </View>
  );
}

/** A row's muted meta line: its parts wrap rather than truncate. */
export function RowMeta({ children }: { children: ReactNode }) {
  return (
    <Text className="font-sans text-caption font-regular text-muted-foreground">{children}</Text>
  );
}

/** A headed group of rows, such as a status section of the viewer's own work (docs/design/screens.md#lists). */
export function RowSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text role="heading" className="font-sans text-title font-semibold text-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}

/**
 * A list with nothing to show (docs/design/components.md#patterns): one sentence and
 * at most one action, no icon or card. It scrolls with the screen around it.
 */
export function ListEmpty({ sentence, action }: { sentence: string; action?: ReactNode }) {
  return (
    <View className="gap-3 py-6">
      <Text className="font-sans text-lead font-regular text-muted-foreground">{sentence}</Text>
      {action}
    </View>
  );
}
