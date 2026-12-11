import { type ReactNode, type RefObject, useEffect, useId, useRef } from "react";

/** The list ListRows sit in: hairline dividers, no card. Named by `label`, or by the heading `labelledBy` names. */
export function RowList({
  label,
  labelledBy,
  children,
}: {
  label?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <ul
      aria-label={label}
      aria-labelledby={labelledBy}
      className="flex flex-col border-t border-border"
    >
      {children}
    </ul>
  );
}

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), [role=combobox]";

/**
 * docs/design/accessibility-web.md: removing a row never leaves focus on
 * `<body>`. When the focused control's row leaves the section (its last action
 * went through, or the live list dropped it), focus moves forward to the row
 * now in its place, else the one before, else the section's heading. A control
 * still on the page (disabled while pending) is waited for.
 */
function useFocusForward(section: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = section.current;
    if (root === null) return;
    const rows = () => [...root.querySelectorAll<HTMLElement>("ul > li")];
    let last: { control: HTMLElement; index: number } | null = null;

    const remember = (event: FocusEvent) => {
      const control = event.target as HTMLElement;
      const row = control.closest("li");
      last = row === null ? null : { control, index: rows().indexOf(row) };
    };
    const handOff = () => {
      const focused = document.activeElement;
      if (last === null || last.control.isConnected) return;
      if (focused !== null && focused !== document.body) return;
      const left = rows();
      const row = left[Math.min(last.index, left.length - 1)];
      const heading = root.querySelector<HTMLElement>("h2");
      const target = row?.querySelector<HTMLElement>(FOCUSABLE) ?? heading;
      last = null;
      if (target === heading && heading !== null) heading.tabIndex = -1;
      target?.focus();
    };

    const observer = new MutationObserver(handOff);
    observer.observe(root, { childList: true, subtree: true });
    root.addEventListener("focusin", remember);
    return () => {
      observer.disconnect();
      root.removeEventListener("focusin", remember);
    };
  }, [section]);
}

/**
 * docs/design/screens.md#lists-grouped-for-your-own-work-flat-with-filters-otherwise:
 * a headed section of a list page, a region named by its `h2`, which hands
 * focus forward when a row with focus leaves it.
 */
export function RowSection({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId();
  const section = useRef<HTMLElement>(null);
  useFocusForward(section);
  return (
    <section ref={section} aria-labelledby={headingId} className="flex flex-col gap-2">
      <h2 id={headingId} className="text-title font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** The class of a row's title link, the row's only primary link, with the contract focus ring. */
export const rowTitleLink =
  "rounded-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/**
 * docs/design/components.md#patterns: the one row pattern for every list. At
 * least `--row-height`, a hairline divider, and slots: `lead` (an avatar or a
 * rank), `title` (a link on the name; the row itself is not clickable),
 * `meta`, `status`, then up to two inline `outline` `sm` `actions`, each named
 * with the row's subject, and an "Actions for {name}" `menu`.
 */
export function ListRow({
  lead,
  title,
  meta,
  status,
  actions,
  menu,
}: {
  lead?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  menu?: ReactNode;
}) {
  return (
    <li className="flex min-h-(--row-height) flex-wrap items-center gap-x-4 gap-y-2 border-b border-border py-2">
      {lead !== undefined && <div className="shrink-0">{lead}</div>}
      <div className="flex min-w-0 flex-1 basis-56 flex-col">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="min-w-0 break-words">{title}</span>
          {status}
        </div>
        {meta !== undefined && (
          <div className="flex flex-wrap items-center gap-x-3 text-caption text-muted-foreground">
            {meta}
          </div>
        )}
      </div>
      {(actions !== undefined || menu !== undefined) && (
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          {menu}
        </div>
      )}
    </li>
  );
}
