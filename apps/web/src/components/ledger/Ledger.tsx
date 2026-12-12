import { Link } from "@tanstack/react-router";
import type { api } from "@urban-legends/backend/api";
import { type LedgerDay, ledgerDays } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import type { FunctionReturnType } from "convex/server";
import { type ReactNode, useId, useState } from "react";
import { RowList, rowTitleLink } from "~/components/ListRow";
import { ShowMore } from "~/components/ShowMore";
import { EmptyState } from "~/components/states";
import { Button } from "~/components/ui/button";
import { UserIdentity, userName } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatTime } from "~/lib/datetime";
import { ledgerTarget } from "~/lib/ledgerTarget";
import { focusRing } from "~/lib/focusRing";
import { cn } from "~/lib/utils";

type LedgerRowView = FunctionReturnType<typeof api.ledger.listForTeam>["rows"][number];
type LedgerPage<Row> = { rows: Row[]; hasMore: boolean };

/** How many rows each Ledger list shows at first, and how many more each "Show more" adds. */
export const LEDGER_PAGE = 20;

type SourceKind = LedgerRowView["sourceKind"];

const SOURCE_NAME: Record<SourceKind, () => string> = {
  entry: m["ledger.source.entry"],
  missionClaim: m["ledger.source.missionClaim"],
  adjustment: m["ledger.source.adjustment"],
};

// A signed amount in the app's locale: "+20", "-5". Amounts are never zero.
function signedAmount(amount: number): string {
  return new Intl.NumberFormat(getLocale(), { signDisplay: "exceptZero" }).format(amount);
}

/**
 * docs/design/components.md#domain-components: one Ledger row, shared by every
 * Ledger list. The signed points (`tabular-nums`), its source link (or the
 * label an Entry or Mission row names itself by), the Team in a list that
 * mixes them, the User or the Team as a whole, the time it happened in the
 * Competition's zone (its day heads the list), and the authored reason. A Reversal reads "Reversal of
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
      <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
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
              className={cn(
                "rounded-sm text-caption text-muted-foreground underline underline-offset-4",
                focusRing,
              )}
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
          <span>{formatTime(row.occurredAt, timeZone)}</span>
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
 * A Ledger, newest first, in one list per day of the Competition's zone, each
 * under a heading (`headingLevel`, h3 by default) with the day's net points,
 * then Show more while older rows remain. Each row renders through
 * `renderRow`, which wraps a LedgerRow.
 */
export function LedgerList<Row extends LedgerRowView>({
  page,
  onShowMore,
  renderRow,
  headingLevel = 3,
  empty,
}: {
  page: LedgerPage<Row>;
  onShowMore: () => void;
  renderRow: (row: Row) => ReactNode;
  headingLevel?: 2 | 3;
  /** The empty state's sentence in place of the default one, e.g. under filters. */
  empty?: { title: string; body: string };
}) {
  const { competition } = useCompetitionScope();
  // Today stays the day the page opened on, as render must stay pure.
  const [now] = useState(Date.now);
  if (page.rows.length === 0)
    return (
      <EmptyState
        title={empty?.title ?? m["ledger.emptyTitle"]()}
        body={empty?.body ?? m["ledger.emptyBody"]()}
      />
    );
  return (
    <ShowMore shown={page.rows.length} hasMore={page.hasMore} onShowMore={onShowMore}>
      <div className="flex flex-col gap-8">
        {ledgerDays(page.rows, competition.timezone, now).map((day) => (
          <Day key={day.key} day={day} headingLevel={headingLevel} renderRow={renderRow} />
        ))}
      </div>
    </ShowMore>
  );
}

// One day: its heading and muted net, then its rows in a list named by the heading.
function Day<Row>({
  day,
  headingLevel,
  renderRow,
}: {
  day: LedgerDay<Row>;
  headingLevel: 2 | 3;
  renderRow: (row: Row) => ReactNode;
}) {
  const id = useId();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <Heading id={id} className="text-title font-semibold">
          {day.heading}
        </Heading>
        <span className="text-caption text-muted-foreground tabular-nums">
          {m["ledger.dayNet"]({ amount: signedAmount(day.net) })}
        </span>
      </div>
      <RowList labelledBy={id}>{day.rows.map(({ row }) => renderRow(row))}</RowList>
    </div>
  );
}
