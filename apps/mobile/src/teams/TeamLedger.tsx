import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { getLocale, m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { type Href, Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { formatInstant } from "../competition/format";
import { useCompetition } from "../competition/SelectedCompetitionProvider";
import { EmptyState } from "../components/EmptyState";
import { useHeldPage } from "../components/heldPage";
import { LoadingView } from "../components/LoadingView";
import { ShowMore } from "../components/ShowMore";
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
      <LedgerRows page={page} />
      <ShowMore
        hasMore={page?.hasMore}
        label={m["ledger.showMore"]()}
        onPress={() => setLimit((current) => current + PAGE_SIZE)}
      />
    </View>
  );
}

function LedgerRows({ page }: { page: Page | undefined }) {
  if (page === undefined) return <LoadingView section />;
  if (page.rows.length === 0) {
    return <EmptyState section title={m["ledger.emptyTitle"]()} body={m["ledger.emptyBody"]()} />;
  }
  return page.rows.map((row) => <LedgerRowView key={row.ledgerId} row={row} />);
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
  return (
    <View
      testID={`ledger-row-${row.ledgerId}`}
      className="gap-1 rounded-lg border border-border bg-card p-4"
    >
      <View className="flex-row items-center gap-3">
        <LedgerWho user={row.user} />
        <Text
          className={`ml-auto font-sans font-semibold ${row.reversal ? "text-muted-foreground" : "text-card-foreground"}`}
        >
          {signedAmount(row.amount)}
        </Text>
      </View>
      <View className="flex-row flex-wrap gap-x-2">
        <LedgerSource row={row} />
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {formatInstant(row.occurredAt, competition.timezone)}
        </Text>
        {row.reversed && (
          <Text className="font-sans text-body font-semibold text-primary">
            {m["ledger.reversed"]()}
          </Text>
        )}
      </View>
      {row.reason !== undefined && (
        <Text className="font-sans text-body font-regular text-card-foreground">{row.reason}</Text>
      )}
    </View>
  );
}

// The member a row credits, or "Team" for a Team-level award.
function LedgerWho({ user }: { user: LedgerRow["user"] }) {
  if (user !== undefined) return <UserIdentity user={user} />;
  return <Text className="font-sans font-semibold text-card-foreground">{m["ledger.team"]()}</Text>;
}

function LedgerSource({ row }: { row: LedgerRow }) {
  const source = row.label ?? SOURCE_NAME[row.sourceKind]();
  const target = ledgerTarget(row.href);
  if (target === undefined)
    return <Text className="font-sans text-body font-regular text-muted-foreground">{source}</Text>;

  return (
    <Link href={target} asChild>
      <Pressable accessibilityRole="link">
        <Text className="font-sans text-body font-regular text-primary">{source}</Text>
      </Pressable>
    </Link>
  );
}
