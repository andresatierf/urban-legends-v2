import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { getLocale, m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRef, useState } from "react";
import { type Href, Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { formatInstant } from "../competition/format";
import { useCompetition } from "../competition/SelectedCompetitionProvider";
import { EmptyState } from "../components/EmptyState";
import { LoadingView } from "../components/LoadingView";
import { UserIdentity } from "../components/UserIdentity";

type Page = FunctionReturnType<typeof api.ledger.listForTeam>;
type LedgerRow = Page["rows"][number];

const PAGE_SIZE = 20;

/**
 * A Team's Ledger, newest first, with "Show more" raising the read's limit as
 * the Inbox does (the test client cannot paginate). Every ledger write lands
 * live. `onLayout` reports the section's offset in its parent, for My Team's
 * `?focus=ledger` to scroll to.
 */
export function TeamLedger({ teamId, onLayout }: { teamId: Id<"teams">; onLayout?: (y: number) => void }) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const result = useQuery(api.ledger.listForTeam, { teamId, limit });
  // Show more changes the args, which drops the result to undefined until the
  // longer page arrives; the last page stays up meanwhile, but never another Team's.
  const last = useRef<{ teamId: Id<"teams">; page: Page } | undefined>(undefined);
  if (result !== undefined) last.current = { teamId, page: result };
  const page = result ?? (last.current?.teamId === teamId ? last.current.page : undefined);

  return (
    <View
      testID="team-ledger"
      className="gap-3"
      onLayout={onLayout && ((event) => onLayout(event.nativeEvent.layout.y))}
    >
      <Text accessibilityRole="header" className="font-heading text-lg font-semibold text-foreground">
        {m["ledger.title"]()}
      </Text>
      {page === undefined ? (
        <LoadingView section />
      ) : page.rows.length === 0 ? (
        <EmptyState section title={m["ledger.emptyTitle"]()} body={m["ledger.emptyBody"]()} />
      ) : (
        page.rows.map((row) => <LedgerRowView key={row.ledgerId} row={row} />)
      )}
      {page?.hasMore && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setLimit((current) => current + PAGE_SIZE)}
          className="items-center rounded-md border border-border px-4 py-3"
        >
          <Text className="font-sans font-medium text-foreground">{m["ledger.showMore"]()}</Text>
        </Pressable>
      )}
    </View>
  );
}

/** The one name of each source a ledger row comes from, as web's LEDGER_SOURCES. */
const SOURCE_NAME = {
  entry: () => m["ledger.source.entry"](),
  missionClaim: () => m["ledger.source.missionClaim"](),
  adjustment: () => m["ledger.source.adjustment"](),
} satisfies Record<LedgerRow["sourceKind"], () => string>;

/** A signed amount in the app's locale: "+20", "-5". Amounts are never zero; as on web. */
function signedAmount(amount: number) {
  return new Intl.NumberFormat(getLocale(), { signDisplay: "exceptZero" }).format(amount);
}

/**
 * The screen a ledger row's `href` (relative to its Competition) opens: an
 * Entry's or a MissionClaim's detail, as web's `ledgerTarget`. Anything else
 * has none, and the row's label stays unlinked.
 */
function ledgerTarget(href: string | undefined): Href | undefined {
  const entry = href?.match(/^entries\/([^/]+)$/);
  if (entry) return { pathname: "/entries/[entryId]", params: { entryId: entry[1]! } };
  const claim = href?.match(/^missions\/[^/]+\/claims\/([^/]+)$/);
  if (claim) return { pathname: "/claims/[claimId]", params: { claimId: claim[1]! } };
  return undefined;
}

/**
 * One ledger row: its date, its User or "Team", its source (or the label an
 * Entry or Mission gives it, linked to that Entry or MissionClaim), the signed amount, muted on a Reversal, the
 * reason when it has one (authored, so never translated), and "Reversed" on an
 * original that has been undone: what web's LedgerRow shows.
 */
function LedgerRowView({ row }: { row: LedgerRow }) {
  const competition = useCompetition();
  const source = row.label ?? SOURCE_NAME[row.sourceKind]();
  const target = ledgerTarget(row.href);
  return (
    <View testID={`ledger-row-${row.ledgerId}`} className="gap-1 rounded-lg border border-border bg-card p-4">
      <View className="flex-row items-center gap-3">
        {row.user !== undefined ? (
          <UserIdentity user={row.user} />
        ) : (
          <Text className="font-sans font-medium text-card-foreground">{m["ledger.team"]()}</Text>
        )}
        <Text
          className={`ml-auto font-sans font-medium ${row.reversal ? "text-muted-foreground" : "text-card-foreground"}`}
        >
          {signedAmount(row.amount)}
        </Text>
      </View>
      <View className="flex-row flex-wrap gap-x-2">
        {target === undefined ? (
          <Text className="font-sans text-sm text-muted-foreground">{source}</Text>
        ) : (
          <Link href={target} asChild>
            <Pressable accessibilityRole="link">
              <Text className="font-sans text-sm text-primary">{source}</Text>
            </Pressable>
          </Link>
        )}
        <Text className="font-sans text-sm text-muted-foreground">
          {formatInstant(row.occurredAt, competition.timezone)}
        </Text>
        {row.reversed && <Text className="font-sans text-sm font-medium text-primary">{m["ledger.reversed"]()}</Text>}
      </View>
      {row.reason !== undefined && <Text className="font-sans text-sm text-card-foreground">{row.reason}</Text>}
    </View>
  );
}
