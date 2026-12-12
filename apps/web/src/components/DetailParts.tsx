import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { PageHeader } from "~/components/PageHeader";
import { ArrowLeft } from "lucide-react";
import { formatInstant } from "~/lib/datetime";

// docs/design/screens.md#detail-pages-one-column: the parts every detail page
// (Team, Entry, Mission, MissionClaim) is built from. One `max-w-3xl` column: a
// back link to the parent list, the PageHeader, then headed sections in order
// Details, Roster, Evidence, History.

/**
 * The page column: the back link over the PageHeader and the page's own
 * controls, then the sections. The PageHeader is rendered here, from `header`,
 * in every state, so the `h1` a route change focused while the page loaded is
 * the same element once it has: a remounted one would drop focus to <body>.
 */
export function DetailPage({
  back,
  header,
  controls,
  children,
}: {
  back: ReactNode;
  header: ComponentProps<typeof PageHeader>;
  /** The creator's, member's or Reviewer's controls, under the header. */
  controls?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <div className="flex flex-col gap-3">
        {back}
        <PageHeader {...header} />
        {controls}
      </div>
      {children}
    </div>
  );
}

/** The leading arrow of the back TextLink, whose text names the parent list. */
export function BackArrow() {
  return <ArrowLeft aria-hidden="true" className="mr-1 inline size-4 align-text-bottom" />;
}

/** A headed section: an `h2` and whitespace, no card. It is a region named by its heading. */
export function Section({
  title,
  lead,
  children,
}: {
  title: string;
  /** A one-line summary under the heading, e.g. "1 of 2 fulfilled". */
  lead?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-title font-semibold">
        {title}
      </h2>
      {lead !== undefined && <p className="text-body text-muted-foreground">{lead}</p>}
      {children}
    </section>
  );
}

/** A label for a fact, or nothing when the fact doesn't apply. */
type Fact = readonly [label: string, value: ReactNode] | false | undefined;

/**
 * docs/design/components.md#patterns: the Facts list, a real `dl` with
 * `dt`/`dd`, two columns from `sm`. Facts that don't apply (`false`) are left out.
 */
export function Facts({ facts }: { facts: Fact[] }) {
  const shown = facts.filter((fact): fact is readonly [string, ReactNode] => Boolean(fact));
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {shown.map(([label, value]) => (
        <div key={label} className="flex min-w-0 flex-col gap-1">
          <dt className="text-caption text-muted-foreground">{label}</dt>
          <dd className="text-body break-words whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** One History row: when, and what happened. */
export type HistoryRow = { at: number; text: string };

/** History: plain time-and-text rows, newest first, times in the Competition's zone. */
export function History({ rows, timeZone }: { rows: HistoryRow[]; timeZone: string }) {
  const newestFirst = [...rows].sort((a, b) => b.at - a.at);
  return (
    <ol className="flex flex-col gap-3">
      {newestFirst.map((row, i) => (
        <li key={i} className="flex flex-col gap-1 sm:flex-row sm:gap-4">
          <time
            dateTime={new Date(row.at).toISOString()}
            className="shrink-0 text-body text-muted-foreground sm:w-56"
          >
            {formatInstant(row.at, timeZone)}
          </time>
          <span className="text-body">{row.text}</span>
        </li>
      ))}
    </ol>
  );
}

/**
 * Inline Edit's focus (docs/design/accessibility-web.md#controls-that-remove-themselves):
 * give `editRef` to the Edit button. Opening moves focus to the form's first
 * field (the form calls `useFirstFieldFocus`); Save or Cancel (`close`)
 * returns it to Edit.
 */
export function useInlineEdit() {
  const [editing, setEditing] = useState(false);
  const editRef = useRef<HTMLButtonElement>(null);
  return {
    editing,
    editRef,
    open: () => setEditing(true),
    close: () => {
      setEditing(false);
      editRef.current?.focus();
    },
  };
}

const FIELD = 'input:not([type="hidden"]), textarea, button, [tabindex="0"]';

/** Focuses the form's first field once it has mounted. */
export function useFirstFieldFocus(formRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>(FIELD)?.focus();
  }, [formRef]);
}
