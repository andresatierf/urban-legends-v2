import { m } from "@urban-legends/i18n";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { useAnnounce } from "~/components/StatusLine";
import { Button } from "~/components/ui/button";

const FOCUSABLE = "a[href], button:not([disabled]), [tabindex]";

/**
 * docs/design/components.md#patterns: a list (`children`) whose query limit
 * grows a page at a time. Showing more moves focus to the first newly loaded
 * row and announces "N more shown"; once nothing is left the button becomes an
 * "All N shown" line. `shown` counts the list's rows.
 */
export function ShowMore({
  shown,
  hasMore,
  onShowMore,
  children,
}: {
  shown: number;
  hasMore: boolean;
  onShowMore: () => void;
  children: ReactNode;
}) {
  const list = useRef<HTMLDivElement>(null);
  // The row count when Show more was pressed, until the new rows land.
  const pending = useRef<number | null>(null);
  const [grown, setGrown] = useState(false);
  const announce = useAnnounce();

  useLayoutEffect(() => {
    const before = pending.current;
    if (before === null || shown <= before) return;
    pending.current = null;
    // The rows of every list in it (a Ledger has one per day), not of lists inside a row.
    const rows = [
      ...(list.current?.querySelectorAll<HTMLElement>("ul > li, ol > li") ?? []),
    ].filter((row) => row.parentElement?.closest("li") === null);
    const first = rows[before];
    if (first !== undefined) {
      const target = first.querySelector<HTMLElement>(FOCUSABLE) ?? first;
      if (target === first) first.tabIndex = -1;
      target.focus();
    }
    announce(m["list.moreShown"]({ count: shown - before }));
  }, [shown, announce]);

  return (
    <>
      <div ref={list} className="contents">
        {children}
      </div>
      {hasMore ? (
        <div>
          <Button
            variant="outline"
            onClick={() => {
              pending.current = shown;
              setGrown(true);
              onShowMore();
            }}
          >
            {m["list.showMore"]()}
          </Button>
        </div>
      ) : (
        grown && (
          <p className="text-caption text-muted-foreground">
            {m["list.allShown"]({ count: shown })}
          </p>
        )
      )}
    </>
  );
}
