import { type ReactNode, useId } from "react";

/** The list ListRows sit in: hairline dividers, no card. */
export function RowList({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <ul aria-label={label} className="flex flex-col border-t border-border">
      {children}
    </ul>
  );
}

/**
 * docs/design/screens.md#lists-grouped-for-your-own-work-flat-with-filters-otherwise:
 * a headed section of a list page, a region named by its `h2`.
 */
export function RowSection({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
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
