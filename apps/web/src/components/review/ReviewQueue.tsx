import { useRouter } from "@tanstack/react-router";
import type { ClientEvents } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import {
  Fragment,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { PageHeader } from "~/components/PageHeader";
import type { Decision, Undo } from "~/components/review/ReviewButtons";
import { ShowMore } from "~/components/ShowMore";
import { useAnnounce } from "~/components/StatusLine";
import { EmptyState, LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { InlineAlert } from "~/components/ui/inline-alert";
import { formatWaiting } from "~/lib/datetime";
import { focusRing } from "~/lib/focusRing";
import { useWrite } from "~/lib/refusal";
import { useWide } from "~/lib/useWide";

// docs/design/screens.md#review-queues-split-pane: Entries and MissionClaims
// share the anatomy. From `lg` the queue sits on the left and the shown item
// on the right; below it the queue is the page and each item opens on its own
// page (the same route with the item's id in the search). Queue rows carry no
// review actions: ReviewActions appear only in the item. The last decision
// stays at the top of the pane, an approval with its Undo, and J/K/A/R work
// while focus is anywhere on the page.

/** Reports a decision on the shown item. */
export type Decided = (decision: Decision) => void;

type Page<Row> = { rows: Row[]; hasMore: boolean };

type ReviewQueueProps<Row> = {
  /** What is reviewed here, as analytics name it. */
  kind: ClientEvents["review_undone"]["kind"];
  title: string;
  /** More of the PageHeader's meta line, after the waiting count. */
  meta?: ReactNode;
  /** The queue list's accessible name. */
  label: string;
  empty: string;
  page: Page<Row> | undefined;
  onShowMore: () => void;
  idOf: (row: Row) => string;
  /** What a row is, for the last decision's line, e.g. "Bravo · Regular". */
  subjectOf: (row: Row) => string;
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
  const [last, setLast] = useState<Last | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const onShortcut = useShortcuts(root);
  const count = page?.rows.length;
  const decided = (next: Omit<Last, "n">) => setLast((was) => ({ ...next, n: (was?.n ?? 0) + 1 }));
  const line = last === null ? null : <LastDecision key={last.n} last={last} kind={props.kind} />;
  return (
    // Focusable, so a click anywhere on the page keeps its shortcuts in reach.
    <div
      ref={root}
      tabIndex={-1}
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-6"
    >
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
        <>
          {line}
          <EmptyQueue sentence={props.empty} />
        </>
      ) : (
        <Queue {...props} page={page} onShortcut={onShortcut} line={line} onDecided={decided} />
      )}
    </div>
  );
}

type QueueProps<Row> = ReviewQueueProps<Row> & {
  page: Page<Row>;
  /** Where the Queue puts what the shortcuts do while it is on screen. */
  onShortcut: ShortcutHandler;
  /** The last decision's line, at the top of whatever is shown. */
  line: ReactNode;
  onDecided: (last: Omit<Last, "n">) => void;
};

function Queue<Row>(props: QueueProps<Row>) {
  const { page, idOf, selected, line } = props;
  const { telemetry } = useRouter().options.context;
  const wide = useWide();
  const shown = useShownIndex(page.rows, idOf, selected);
  const decided = useDecided(props, shown);
  const row = page.rows[shown]!;
  const pane = useRef<HTMLDivElement>(null);
  // Below `lg` an item shows only once opened, on a page of its own.
  const showList = wide || selected === undefined;
  const showItem = wide || selected !== undefined;
  useKeptFocus(showItem ? idOf(row) : undefined, selected, wide);
  useOnShortcut(props.onShortcut, (action) => {
    if (!showItem) return;
    if (action === "approve" || action === "reject") {
      const button = pane.current?.querySelector<HTMLButtonElement>(
        `[data-review-action="${action}"]`,
      );
      // Still loading, not offered, or already in flight: the key does nothing.
      if (button == null || button.disabled) return;
      telemetry.capture("review_shortcut_used", { action });
      button.click();
      return;
    }
    const next = page.rows[shown + (action === "next" ? 1 : -1)];
    if (next === undefined) return;
    props.open(idOf(next));
    // Beside the list, focus follows to the row; an item page focuses its heading.
    if (wide) rowLink(idOf(next))?.focus();
  });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(18rem,24rem)_1fr]">
      {showList && (
        <div className="flex flex-col gap-4 lg:border-r lg:border-border lg:pr-6">
          {!showItem && line}
          <ShowMore shown={page.rows.length} hasMore={page.hasMore} onShowMore={props.onShowMore}>
            <ul
              aria-label={props.label}
              className="flex flex-col border-t border-border [&>li]:px-2 [&>li:has([aria-current])]:bg-accent"
            >
              {page.rows.map((r, index) => props.row(r, wide && index === shown))}
            </ul>
          </ShowMore>
          {wide && <ShortcutHint />}
        </div>
      )}
      {showItem && (
        <div ref={pane} className="flex flex-col gap-4">
          {!wide && props.back}
          {line}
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

/**
 * After a decision the next item opens, the decision takes the top of the pane
 * (an approval with its Undo), and the number left is announced.
 */
function useDecided<Row>(props: QueueProps<Row>, shown: number): Decided {
  const announce = useAnnounce();
  const latest = useRef({ props, shown });
  useEffect(() => {
    latest.current = { props, shown };
  });
  const decidedRow = props.page.rows[shown]!;

  return (decision) => {
    const { props: now, shown: index } = latest.current;
    const decidedId = now.idOf(decidedRow);
    // The queue may already have dropped the decided item, or not yet.
    const rest = now.page.rows.filter((row) => now.idOf(row) !== decidedId);
    const next = rest[Math.min(index, rest.length - 1)];
    now.open(next === undefined ? undefined : now.idOf(next));
    const subject = now.subjectOf(decidedRow);
    const message =
      decision.kind === "approved"
        ? m["review.approvedItem"]({ subject })
        : m["review.rejectedItem"]({ subject });
    now.onDecided({
      text: message,
      subject,
      ...(decision.kind === "approved" && { undo: decision.undo }),
    });
    const count = rest.length;
    announce(
      count === 0 && !now.page.hasMore
        ? m["review.noneLeft"]({ message })
        : m["review.left"]({ message, count }),
    );
  };
}

/** The last decision on this page; `n` counts them, so each starts afresh. */
type Last = { n: number; text: string; subject: string; undo?: Undo };

/**
 * The last decision as a line at the top of the pane, until the next one. An
 * approval offers Undo, which rejects it with a set reason (its Reversals); the
 * line then says so and takes focus from the gone button. A refused Undo is an
 * InlineAlert under it.
 */
function LastDecision({ last, kind }: { last: Last; kind: ReviewQueueProps<never>["kind"] }) {
  const { telemetry } = useRouter().options.context;
  const announce = useAnnounce();
  const [undone, setUndone] = useState(false);
  const { pending, refused, run } = useWrite(last.undo?.refusalText);
  const line = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (undone) line.current?.focus();
  }, [undone]);
  const { undo, subject } = last;

  return (
    <div className="flex flex-col gap-2 border-b border-border pb-4">
      <div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-2">
        <p ref={line} tabIndex={-1} className={`rounded-sm ${focusRing}`}>
          {undone ? m["review.undone"]({ subject }) : last.text}
        </p>
        {undo !== undefined && !undone && (
          <Button
            variant="outline"
            size="sm"
            pending={pending}
            onClick={() =>
              run(undo.run, {
                done: () => {
                  setUndone(true);
                  telemetry.capture("review_undone", { kind });
                  announce(m["review.undone"]({ subject }));
                },
              })
            }
          >
            {m["review.undo"]()}
          </Button>
        )}
      </div>
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
    </div>
  );
}

type Shortcut = "next" | "previous" | "approve" | "reject";
type ShortcutHandler = RefObject<((action: Shortcut) => void) | null>;
const SHORTCUTS: Record<string, Shortcut> = { j: "next", k: "previous", a: "approve", r: "reject" };
/** Where a letter is typed, never a shortcut. */
const TYPING = "input, textarea, select, [contenteditable], [role=combobox], [role=textbox]";

/**
 * docs/design/accessibility-web.md#review-queue-shortcuts: J and K move to the
 * next and previous item, A approves and R opens Reject, while focus is inside
 * `root` (dialogs portal out of it). Not with a modifier, not held down, and
 * never while typing in a field. What they do is the returned ref's, set by
 * `useOnShortcut`. Both are layout effects, so a key works from the moment the
 * queue is on screen: a passive effect may run later, and drop the first press.
 */
function useShortcuts(root: RefObject<HTMLElement | null>): ShortcutHandler {
  const handler: ShortcutHandler = useRef(null);
  useLayoutEffect(() => {
    const element = root.current;
    if (element === null) return;
    const onKey = (event: KeyboardEvent) => {
      const action = SHORTCUTS[event.key.toLowerCase()];
      if (handler.current === null || action === undefined) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if ((event.target as Element).closest(TYPING) !== null) return;
      event.preventDefault();
      handler.current(action);
    };
    element.addEventListener("keydown", onKey);
    return () => element.removeEventListener("keydown", onKey);
  }, [root]);
  return handler;
}

/** Makes the shortcuts do `act` while the caller is mounted. */
function useOnShortcut(handlerRef: ShortcutHandler, act: (action: Shortcut) => void) {
  useLayoutEffect(() => {
    handlerRef.current = act;
    return () => {
      handlerRef.current = null;
    };
  });
}

/** The shortcuts, under the queue where a keyboard is likely. */
function ShortcutHint() {
  const keys: [string[], string][] = [
    [["J", "K"], m["review.keyMove"]()],
    [["A"], m["review.keyApprove"]()],
    [["R"], m["review.keyReject"]()],
  ];
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted-foreground pointer-coarse:hidden">
      <span className="sr-only">{m["review.shortcuts"]()}:</span>
      {keys.map(([letters, label]) => (
        <span key={label} className="inline-flex items-center gap-1">
          {letters.map((letter) => (
            <kbd
              key={letter}
              className="min-w-5 rounded-sm border border-border px-1 text-center font-sans text-foreground"
            >
              {letter}
            </kbd>
          ))}
          {label}
        </span>
      ))}
    </p>
  );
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
function EmptyQueue({ sentence }: { sentence: string }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (focusLost()) document.querySelector<HTMLElement>("main h1")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return <EmptyState sentence={sentence} />;
}

function focusLost() {
  const active = document.activeElement;
  return active === null || active === document.body || !active.isConnected;
}

/** An item's row link in the queue, if it is listed. */
function rowLink(id: string) {
  return document.querySelector<HTMLElement>(`main li a[href$="=${id}"]`);
}

// The shown item's heading, else the row of the item just left, else the page's h1.
function focusTarget(left: string | undefined) {
  const row = left === undefined ? null : rowLink(left);
  return (
    document.getElementById(ITEM_HEADING) ?? row ?? document.querySelector<HTMLElement>("main h1")
  );
}

/** A queue row's title: "{Team} · {Tier or Mission} · +{points}". */
export function RowTitle({ subject, points }: { subject: string[]; points: number }) {
  return (
    <>
      {subject.join(" · ")} · <span className="tabular-nums">+{points}</span>
    </>
  );
}

/** A queue row's meta line: how long it has waited, and its Evidence. */
export function RowMeta({
  waitingSince,
  now,
  evidence,
}: {
  waitingSince: number;
  now: number;
  evidence: number;
}) {
  return (
    <>
      <span>{m["review.waitingFor"]({ duration: formatWaiting(waitingSince, now) })}</span>
      <span>{m["review.evidenceCount"]({ count: evidence })}</span>
    </>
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
