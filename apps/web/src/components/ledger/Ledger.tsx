import { Link } from "@tanstack/react-router";
import type { api } from "@urban-legends/backend/api";
import { getLocale, m } from "@urban-legends/i18n";
import type { FunctionReturnType } from "convex/server";
import type { ReactNode } from "react";
import { RowList, rowTitleLink } from "~/components/ListRow";
import { ShowMore } from "~/components/ShowMore";
import { EmptyState } from "~/components/states";
import { Button } from "~/components/ui/button";
import { UserIdentity, userName } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { ledgerTarget } from "~/lib/ledgerTarget";

type LedgerRowView = FunctionReturnType<typeof api.ledger.listForTeam>["rows"][number];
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

// A signed amount in the app's locale: "+20", "-5". Amounts are never zero.
function signedAmount(amount: number): string {
  return new Intl.NumberFormat(getLocale(), { signDisplay: "exceptZero" }).format(amount);
}

/**
 * docs/design/components.md#domain-components: one Ledger row, shared by every
 * Ledger list. The signed points (`tabular-nums`), its source link (or the
 * label an Entry or Mission row names itself by), the Team in a list that
 * mixes them, the User or the Team as a whole, when it happened in the
 * Competition's zone, and the authored reason. A Reversal reads "Reversal of
 * {source}" and is never reversible; the row it undid says "Reversed" as muted
 * text, linking to it. `onReverse` offers Reverse, named by the row's subject.
 */
export function LedgerRow({
  row,
  timeZone,
  team,
  onReverse,
}: {
  row: LedgerRowView;
  timeZone: string;
  team?: string;
  onReverse?: (() => void) | undefined;
}) {
  const source = row.label ?? SOURCE_NAME[row.sourceKind]();
  const { competition } = useCompetitionScope();
  const target = ledgerTarget(competition._id, row.href);
  const name = row.reversal ? m["ledger.reversalOf"]({ source }) : source;
  const subject = row.user === undefined ? (team ?? m["ledger.team"]()) : userName(row.user);
  return (
    <li
      id={rowAnchor(row.ledgerId)}
      className="flex min-h-(--row-height) flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2"
    >
      <span className="w-12 shrink-0 text-right font-semibold tabular-nums">
        {signedAmount(row.amount)}
      </span>
      <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {target === undefined ? (
            <span className="font-semibold">{name}</span>
          ) : (
            <Link to={target} className={rowTitleLink}>
              {name}
            </Link>
          )}
          {row.reversedBy !== undefined && (
            <a
              href={`#${rowAnchor(row.reversedBy)}`}
              className="text-caption text-muted-foreground underline underline-offset-4"
            >
              {m["ledger.reversed"]()}
            </a>
          )}
        </div>
        {row.reason !== undefined && <p className="text-body break-words">{row.reason}</p>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted-foreground">
          {team !== undefined && <span className="font-semibold">{team}</span>}
          {row.user === undefined ? (
            <span>{m["ledger.team"]()}</span>
          ) : (
            <UserIdentity user={row.user} />
          )}
          <span>{formatInstant(row.occurredAt, timeZone)}</span>
        </div>
      </div>
      {onReverse !== undefined && !row.reversal && (
        <Button
          variant="outline"
          size="sm"
          aria-label={m["ledger.reverseRow"]({
            source: row.reason ?? source,
            amount: signedAmount(row.amount),
            subject,
          })}
          onClick={onReverse}
        >
          {m["ledger.reverse"]()}
        </Button>
      )}
    </li>
  );
}

const rowAnchor = (ledgerId: string) => `ledger-${ledgerId}`;

/**
 * A Ledger list, newest first, with Show more while older rows remain. Each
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
  if (page.rows.length === 0)
    return <EmptyState title={m["ledger.emptyTitle"]()} body={m["ledger.emptyBody"]()} />;
  return (
    <ShowMore shown={page.rows.length} hasMore={page.hasMore} onShowMore={onShowMore}>
      <RowList label={m["ledger.title"]()}>{page.rows.map(renderRow)}</RowList>
    </ShowMore>
  );
}
