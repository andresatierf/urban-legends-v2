import { m } from "@urban-legends/i18n";
import { Fragment, type ReactNode, useEffect, useRef, useState } from "react";
import { PageHeader } from "~/components/PageHeader";
import { ShowMore } from "~/components/ShowMore";
import { useAnnounce } from "~/components/StatusLine";
import { EmptyState, LoadingView } from "~/components/states";
import { useWide } from "~/lib/useWide";

// docs/design/screens.md#review-queues-split-pane: Entries and MissionClaims
// share the anatomy. From `lg` the queue sits on the left and the shown item
// on the right; below it the queue is the page and each item opens on its own
// page (the same route with the item's id in the search). Queue rows carry no
// review actions: ReviewActions appear only in the item.

/** Reports a decision on the shown item, e.g. "Entry approved.". */
export type Decided = (message: string) => void;

type Page<Row> = { rows: Row[]; hasMore: boolean };

type ReviewQueueProps<Row> = {
  title: string;
  /** More of the PageHeader's meta line, after the waiting count. */
  meta?: ReactNode;
  /** The queue list's accessible name. */
  label: string;
  empty: { title: string; body: string };
  page: Page<Row> | undefined;
  onShowMore: () => void;
  idOf: (row: Row) => string;
  /** The item id the URL names, if any. */
  selected: string | undefined;
  /** Opens an item (or, with `undefined`, the bare queue), replacing the history entry. */
  open: (id: string | undefined) => void;
  /** A queue row: a ListRow whose title link opens the item, `aria-current` when it is shown. */
  row: (row: Row, current: boolean) => ReactNode;
  /** The phone item page's link back to the queue. */
  back: ReactNode;
  /** The shown item; its heading carries `itemHeading` props. */
  item: (row: Row, decided: Decided) => ReactNode;
};

/** The id the shown item's heading carries, for focus. */
const ITEM_HEADING = "review-item-heading";

/** Props for the shown item's `h2`: it takes focus when the item opens on its own. */
export const itemHeading = { id: ITEM_HEADING, tabIndex: -1 } as const;

export function ReviewQueue<Row>(props: ReviewQueueProps<Row>) {
  const { title, meta, page } = props;
  const count = page?.rows.length;
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-6">
      <PageHeader
        title={title}
        meta={
          <span className="flex flex-wrap gap-x-3">
            {count !== undefined && count > 0 && <span>{m["review.waiting"]({ count })}</span>}
            {meta}
          </span>
        }
      />
      {page === undefined ? (
        <LoadingView />
      ) : page.rows.length === 0 ? (
        <EmptyQueue {...props.empty} />
      ) : (
        <Queue {...props} page={page} />
      )}
    </div>
  );
}

function Queue<Row>(props: ReviewQueueProps<Row> & { page: Page<Row> }) {
  const { page, idOf, selected } = props;
  const wide = useWide();
  const shown = useShownIndex(page.rows, idOf, selected);
  const decided = useDecided(props, shown);
  const row = page.rows[shown]!;
  // Below `lg` an item shows only once opened, on a page of its own.
  const showList = wide || selected === undefined;
  const showItem = wide || selected !== undefined;
  useKeptFocus(showItem ? idOf(row) : undefined, selected, wide);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(18rem,24rem)_1fr]">
      {showList && (
        <div className="lg:border-r lg:border-border lg:pr-6">
          <ShowMore shown={page.rows.length} hasMore={page.hasMore} onShowMore={props.onShowMore}>
            <ul
              aria-label={props.label}
              className="flex flex-col border-t border-border [&>li]:px-2 [&>li:has([aria-current])]:bg-accent"
            >
              {page.rows.map((r, index) => props.row(r, wide && index === shown))}
            </ul>
          </ShowMore>
        </div>
      )}
      {showItem && (
        <div className="flex flex-col gap-4">
          {!wide && props.back}
          {/* Keyed by item: another item starts with its own dialogs and reads. */}
          <Fragment key={idOf(row)}>{props.item(row, decided)}</Fragment>
        </div>
      )}
    </div>
  );
}

/**
 * The index of the item shown: the one the URL names, else (when it has left
 * the queue, decided here or by someone else) the one that took its place,
 * else the oldest.
 */
function useShownIndex<Row>(rows: Row[], idOf: (row: Row) => string, selected?: string) {
  const [last, setLast] = useState(0);
  const named = selected === undefined ? -1 : rows.findIndex((row) => idOf(row) === selected);
  const index = named >= 0 ? named : Math.min(last, rows.length - 1);
  if (index !== last) setLast(index);
  return index;
}

/** After a decision the next item opens and the number left is announced. */
function useDecided<Row>(props: ReviewQueueProps<Row> & { page: Page<Row> }, shown: number) {
  const announce = useAnnounce();
  const latest = useRef({ props, shown });
  useEffect(() => {
    latest.current = { props, shown };
  });
  const decidedId = props.idOf(props.page.rows[shown]!);

  return (message: string) => {
    const { props: now, shown: index } = latest.current;
    // The queue may already have dropped the decided item, or not yet.
    const rest = now.page.rows.filter((row) => now.idOf(row) !== decidedId);
    const next = rest[Math.min(index, rest.length - 1)];
    now.open(next === undefined ? undefined : now.idOf(next));
    const count = rest.length;
    announce(
      count === 0 && !now.page.hasMore
        ? m["review.noneLeft"]({ message })
        : m["review.left"]({ message, count }),
    );
  };
}

/**
 * Keeps focus on the page when what is shown changes under it. Below `lg`,
 * opening an item focuses its heading and going back focuses the row it came
 * from. From `lg`, focus moves only when it was lost (a decision unmounting
 * the dialog that held it): focus the user put on a row stays there.
 */
function useKeptFocus(itemId: string | undefined, selected: string | undefined, wide: boolean) {
  const opened = useRef(selected);
  const shown = useRef(itemId);
  useEffect(() => {
    const left = opened.current;
    const changed = left !== selected || shown.current !== itemId;
    opened.current = selected;
    shown.current = itemId;
    if (changed && (!wide || focusLost())) focusTarget(left)?.focus();
  }, [itemId, selected, wide]);
}

/**
 * The empty queue. The last decision unmounts the Queue (and its kept focus) along with the
 * button and dialog that held focus, so focus goes to the page's h1 rather than `<body>`
 * (docs/design/accessibility-web.md#controls-that-remove-themselves). A frame later, once the
 * closing dialog has tried to hand focus back to its gone trigger.
 */
function EmptyQueue({ title, body }: { title: string; body: string }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (focusLost()) document.querySelector<HTMLElement>("main h1")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return <EmptyState title={title} body={body} />;
}

function focusLost() {
  const active = document.activeElement;
  return active === null || active === document.body || !active.isConnected;
}

// The shown item's heading, else the row of the item just left, else the page's h1.
function focusTarget(left: string | undefined) {
  const row =
    left === undefined ? null : document.querySelector<HTMLElement>(`main li a[href$="=${left}"]`);
  return (
    document.getElementById(ITEM_HEADING) ?? row ?? document.querySelector<HTMLElement>("main h1")
  );
}

/** A label/value list for the item's facts, two columns from `sm`. */
export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-col">
          <dt className="text-caption text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
