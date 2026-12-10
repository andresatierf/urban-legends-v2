import { m } from "@urban-legends/i18n";
import { type RefObject, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Text, type View } from "react-native";
import { announce } from "../a11y/announce";

/** A paged list's rows, as `ShowMore` follows them: `useShownRows` makes one. */
type ShownRows = {
  count: number;
  paged: boolean;
  /** The ref for the row at `index`: set only on the first row a Show more loads. */
  rowRef: (index: number) => RefObject<View | null> | undefined;
  request: () => void;
};

/**
 * Follows a paged list's rows (`rowsOf` its `page`) for its ShowMore: once a Show more's rows
 * land, it announces "N more shown" and moves screen-reader focus to the first
 * of them (docs/design/components.md#patterns). Give each row `rowRef(index)`.
 */
export function useShownRows<Page>(
  page: Page | undefined,
  rowsOf: (page: Page) => readonly unknown[],
): ShownRows {
  const count = page === undefined ? 0 : rowsOf(page).length;
  // The row count when Show more was last pressed: its first new row is at that index.
  const [from, setFrom] = useState<number>();
  const announced = useRef<number>(undefined);
  const firstNew = useRef<View>(null);

  useEffect(() => {
    const more = newlyShown(from, count, announced.current);
    if (more === undefined) return;
    announced.current = from;
    announce(m["list.moreShown"]({ count: more }));
    if (firstNew.current !== null)
      AccessibilityInfo.sendAccessibilityEvent(firstNew.current, "focus");
  }, [count, from]);

  return {
    count,
    paged: from !== undefined,
    rowRef: (index) => (index === from ? firstNew : undefined),
    request: () => setFrom(count),
  };
}

// How many rows the Show more pressed at `from` rows has brought in, once they land and only once.
function newlyShown(from: number | undefined, count: number, announced: number | undefined) {
  if (from === undefined || announced === from) return undefined;
  return count > from ? count - from : undefined;
}

/**
 * A paged list's "Show more", an `outline` button there while the read has
 * more rows. Once a Show more has emptied the list it becomes an "All N shown"
 * line.
 */
export function ShowMore({
  rows,
  hasMore,
  label,
  onPress,
}: {
  rows: ShownRows;
  hasMore: boolean | undefined;
  label: string;
  onPress: () => void;
}) {
  if (hasMore === false && rows.paged) {
    return (
      <Text className="text-center font-sans text-caption font-regular text-muted-foreground tabular-nums">
        {m["list.allShown"]({ count: rows.count })}
      </Text>
    );
  }
  if (hasMore !== true) return null;

  return (
    <Pressable
      role="button"
      onPress={() => {
        rows.request();
        onPress();
      }}
      className="min-h-12 items-center justify-center rounded-lg border border-border px-4 active:bg-accent"
    >
      <Text className="font-sans text-body font-semibold text-foreground">{label}</Text>
    </Pressable>
  );
}
