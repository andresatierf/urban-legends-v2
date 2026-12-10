import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { Text, View } from "react-native";
import { useCompetition } from "../competition/SelectedCompetitionProvider";
import { EmptyState } from "../components/EmptyState";
import { useHeldPage } from "../components/heldPage";
import { LoadingView } from "../components/LoadingView";
import { LedgerRow } from "../components/LedgerRow";
import { ShowMore, useShownRows } from "../components/ShowMore";

type Page = FunctionReturnType<typeof api.ledger.listForTeam>;
type ShownRows = ReturnType<typeof useShownRows>;

const PAGE_SIZE = 20;

/**
 * A Team's Ledger, newest first, with "Show more" raising the read's limit as
 * the Inbox does (the test client cannot paginate). Every ledger write lands
 * live. `onLayout` reports the section's offset in its parent, for My Team's
 * `?focus=ledger` to scroll to.
 */
export function TeamLedger({
  teamId,
  onLayout,
}: {
  teamId: Id<"teams">;
  onLayout?: (y: number) => void;
}) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  // The last page stays up while a longer one loads, but never another Team's.
  const page = useHeldPage(useQuery(api.ledger.listForTeam, { teamId, limit }), teamId);
  const rows = useShownRows(page, (loaded) => loaded.rows);

  return (
    <View
      testID="team-ledger"
      className="gap-3"
      onLayout={onLayout && ((event) => onLayout(event.nativeEvent.layout.y))}
    >
      <Text
        accessibilityRole="header"
        className="font-sans text-title font-semibold text-foreground"
      >
        {m["ledger.title"]()}
      </Text>
      <LedgerRows page={page} rows={rows} />
      <ShowMore
        rows={rows}
        hasMore={page?.hasMore}
        label={m["ledger.showMore"]()}
        onPress={() => setLimit((current) => current + PAGE_SIZE)}
      />
    </View>
  );
}

function LedgerRows({ page, rows }: { page: Page | undefined; rows: ShownRows }) {
  const competition = useCompetition();
  if (page === undefined) return <LoadingView section />;
  if (page.rows.length === 0) {
    return <EmptyState section title={m["ledger.emptyTitle"]()} body={m["ledger.emptyBody"]()} />;
  }
  return (
    <View role="list" className="border-t border-border">
      {page.rows.map((row, index) => (
        <LedgerRow
          key={row.ledgerId}
          ref={rows.rowRef(index)}
          row={row}
          timezone={competition.timezone}
        />
      ))}
    </View>
  );
}
