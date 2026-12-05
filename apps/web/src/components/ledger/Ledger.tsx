import { Link } from "@tanstack/react-router";
import type { api } from "@urban-legends/backend/api";
import { getLocale, m } from "@urban-legends/i18n";
import type { FunctionReturnType } from "convex/server";
import { type ReactNode, useRef } from "react";
import { EmptyState } from "~/components/states";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { cn } from "~/lib/utils";

export type LedgerRowView = FunctionReturnType<typeof api.ledger.listForTeam>["rows"][number];
type LedgerPage<Row> = { rows: Row[]; hasMore: boolean };

/** How many rows each Ledger list shows at first, and how many more each "Show more" adds. */
export const LEDGER_PAGE = 20;

export type SourceKind = LedgerRowView["sourceKind"];

/** Every source a ledger row comes from, in filter order, with its name. */
export const LEDGER_SOURCES: readonly (readonly [SourceKind, () => string])[] = [
  ["entry", m["ledger.source.entry"]],
  ["missionClaim", m["ledger.source.missionClaim"]],
  ["adjustment", m["ledger.source.adjustment"]],
];
const SOURCE_NAME = Object.fromEntries(LEDGER_SOURCES) as Record<SourceKind, () => string>;

/**
 * The last page a Ledger read returned for the same `key`: a raised limit
 * makes `useQuery` undefined until the longer page loads, and the old rows stay
 * up meanwhile. A new `key` (another filter) never shows the old rows: it is
 * undefined until its own page arrives.
 */
export function useLastPage<Page>(page: Page | undefined, key: string): Page | undefined {
  const last = useRef<{ key: string; page: Page } | undefined>(undefined);
  if (page !== undefined) last.current = { key, page };
  return page ?? (last.current?.key === key ? last.current.page : undefined);
}

// A signed amount in the app's locale: "+20", "-5". Amounts are never zero.
function signedAmount(amount: number): string {
  return new Intl.NumberFormat(getLocale(), { signDisplay: "exceptZero" }).format(amount);
}

// A row's `href` is relative to its Competition and names no client route:
// `entries/<entryId>` is the Entry's detail. Any other target (Missions' are
// still to come) shows its label unlinked rather than a broken link.
function entryTarget(href: string | undefined): string | undefined {
  return href?.match(/^entries\/([^/]+)$/)?.[1];
}

/**
 * One Ledger row, shared by every Ledger list: when it happened in the
 * Competition's zone, the User or the Team as a whole, its source (or the label
 * an Entry or Mission row names itself by), the signed amount (muted on a
 * Reversal), the authored reason, and a Reversed marker. `team` names the
 * row's Team in a list that mixes them; `children` is the row's own actions.
 */
export function LedgerRow({
  row,
  timeZone,
  team,
  children,
}: {
  row: LedgerRowView;
  timeZone: string;
  team?: string;
  children?: ReactNode;
}) {
  const source = row.label ?? SOURCE_NAME[row.sourceKind]();
  const { competition } = useCompetitionScope();
  const entryId = entryTarget(row.href);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
      <span className={cn("w-16 font-medium tabular-nums", row.reversal && "text-muted-foreground")}>
        {signedAmount(row.amount)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {team !== undefined && <span className="font-medium">{team}</span>}
          {row.user === undefined ? <span>{m["ledger.team"]()}</span> : <UserIdentity user={row.user} />}
          {entryId === undefined ? (
            <span className="text-sm text-muted-foreground">{source}</span>
          ) : (
            <Link
              to="/c/$competitionId/entries/$entryId"
              params={{ competitionId: competition._id, entryId }}
              className="text-sm text-primary underline-offset-4 hover:underline"
            >
              {source}
            </Link>
          )}
          {row.reversed && <Badge variant="secondary">{m["ledger.reversed"]()}</Badge>}
        </div>
        {row.reason !== undefined && <p className="text-sm break-words">{row.reason}</p>}
        <span className="text-xs text-muted-foreground">{formatInstant(row.occurredAt, timeZone)}</span>
      </div>
      {children}
    </li>
  );
}

/**
 * A Ledger list, newest first, with "Show more" while older rows remain. Each
 * row renders through `renderRow`, which wraps a LedgerRow.
 */
export function LedgerList<Row extends LedgerRowView>({
  page,
  onShowMore,
  renderRow,
}: {
  page: LedgerPage<Row>;
  onShowMore: () => void;
  renderRow: (row: Row) => ReactNode;
}) {
  if (page.rows.length === 0) return <EmptyState title={m["ledger.emptyTitle"]()} body={m["ledger.emptyBody"]()} />;
  return (
    <>
      <ul aria-label={m["ledger.title"]()} className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
        {page.rows.map(renderRow)}
      </ul>
      {page.hasMore && (
        <div>
          <Button variant="outline" onClick={onShowMore}>
            {m["ledger.showMore"]()}
          </Button>
        </div>
      )}
    </>
  );
}
