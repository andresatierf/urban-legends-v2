import { Link } from "@tanstack/react-router";
import type { api } from "@urban-legends/backend/api";
import { type LedgerDay, ledgerDays } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import type { FunctionReturnType } from "convex/server";
import { type ReactNode, useId, useState } from "react";
import { RowList, rowTitleLink } from "~/components/ListRow";
import { ShowMore } from "~/components/ShowMore";
import { EmptyState } from "~/components/states";
import { Button } from "~/components/ui/button";
import { UserIdentity, userName } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant, formatTime } from "~/lib/datetime";
import { ledgerTarget } from "~/lib/ledgerTarget";
import { focusRing } from "~/lib/focusRing";
import { signedAmount } from "~/lib/points";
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

/**
 * docs/design/components.md#domain-components: one Ledger row, shared by every
 * Ledger list. The signed points (`tabular-nums`), its source link (or the
 * label an Entry or Mission row names itself by), the Team in a list that
 * mixes them, the User or the Team as a whole, when it happened in the
 * Competition's zone (the time alone under its posted day's heading, the date too when
 * `dated`), and the authored reason. A Reversal reads "Reversal of {source}" beside a
 * VOID mark and is never reversible; the row it undid carries the same mark, linking to its
 * Reversal, with its amount struck through. `onReverse` offers Reverse, named by the row's subject.
 */
export function LedgerRow({
  row,
  timeZone,
  dated = false,
  team,
  onReverse,
}: {
  row: LedgerRowView;
  timeZone: string;
  dated?: boolean;
  team?: string;
  onReverse?: (() => void) | undefined;
}) {
  const source = row.label ?? SOURCE_NAME[row.sourceKind]();
  const name = row.reversal ? m["ledger.reversalOf"]({ source }) : source;
  const subject = row.user === undefined ? (team ?? m["ledger.team"]()) : userName(row.user);
  return (
    <li
      id={rowAnchor(row.ledgerId)}
      className="flex min-h-(--row-height) flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2"
    >
      <span
        className={cn(
          "w-12 shrink-0 text-right font-semibold tabular-nums",
          row.reversedBy !== undefined && "line-through decoration-destructive decoration-2",
        )}
      >
        {signedAmount(row.amount)}
      </span>
      <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
        <RowTitle row={row} name={name} />
        {row.reason !== undefined && <p className="text-body break-words">{row.reason}</p>}
        <RowMeta
          row={row}
          team={team}
          when={(dated ? formatInstant : formatTime)(row.occurredAt, timeZone)}
        />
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

// The row's name, linked to its source when it has one, and its VOID mark: plain on a
// Reversal, a link to the Reversal on the row it cancels.
function RowTitle({ row, name }: { row: LedgerRowView; name: string }) {
  const { competition } = useCompetitionScope();
  const target = ledgerTarget(competition._id, row.href);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {target === undefined ? (
        <span className="font-semibold">{name}</span>
      ) : (
        <Link to={target} className={rowTitleLink}>
          {name}
        </Link>
      )}
      {row.reversal && <span className={voidMark}>{m["ledger.void"]()}</span>}
      {row.reversedBy !== undefined && (
        <a
          href={`#${rowAnchor(row.reversedBy)}`}
          aria-label={m["ledger.voidReversed"]()}
          className={cn(voidMark, "underline underline-offset-2", focusRing)}
        >
          {m["ledger.void"]()}
        </a>
      )}
    </div>
  );
}

// The Team in a list that mixes them, the User or "Team", and when it happened.
function RowMeta({
  row,
  team,
  when,
}: {
  row: LedgerRowView;
  team: string | undefined;
  when: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted-foreground">
      {team !== undefined && <span className="font-semibold">{team}</span>}
      {row.user === undefined ? (
        <span>{m["ledger.team"]()}</span>
      ) : (
        <UserIdentity user={row.user} />
      )}
      <time dateTime={new Date(row.occurredAt).toISOString()}>{when}</time>
    </div>
  );
}

// The VOID mark on a Reversal and on the row it cancels: never colour alone, its text says it.
const voidMark =
  "inline-flex shrink-0 items-center rounded-sm bg-destructive-subtle px-2 text-caption font-semibold text-destructive";

const rowAnchor = (ledgerId: string) => `ledger-${ledgerId}`;

/**
 * A Ledger, newest first, in one list per day it was posted in the Competition's zone, each
 * under a heading (`headingLevel`, h3 by default, a step below a section's h2) with the day's
 * net points, then Show more while older rows remain. Each row renders through `renderRow`,
 * which wraps a LedgerRow and passes it `dated` for a row that happened on another day.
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
  renderRow: (row: Row, dated: boolean) => ReactNode;
  headingLevel?: 2 | 3;
  /** The empty state's sentence in place of the default one, e.g. under filters. */
  empty?: string;
}) {
  const { competition } = useCompetitionScope();
  // Today stays the day the page opened on, as render must stay pure.
  const [now] = useState(Date.now);
  if (page.rows.length === 0) return <EmptyState sentence={empty ?? m["ledger.none"]()} />;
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

// One posted day: its heading and muted net, then its rows in a list named by the heading.
function Day<Row>({
  day,
  headingLevel,
  renderRow,
}: {
  day: LedgerDay<Row>;
  headingLevel: 2 | 3;
  renderRow: (row: Row, dated: boolean) => ReactNode;
}) {
  const id = useId();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <Heading id={id} className="text-lead font-semibold">
          {day.heading}
        </Heading>
        <span className="text-caption text-muted-foreground tabular-nums">
          {m["ledger.dayNet"]({ amount: signedAmount(day.net) })}
        </span>
      </div>
      <RowList labelledBy={id}>{day.rows.map(({ row, dated }) => renderRow(row, dated))}</RowList>
    </div>
  );
}
