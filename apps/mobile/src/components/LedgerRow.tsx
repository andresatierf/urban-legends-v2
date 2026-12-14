import type { api } from "@urban-legends/backend/api";
import { getLocale, m } from "@urban-legends/i18n";
import type { FunctionReturnType } from "convex/server";
import { type Href, Link } from "expo-router";
import type { Ref } from "react";
import { Pressable, Text, View } from "react-native";
import { formatInstant, formatTime } from "../competition/format";
import { UserIdentity } from "./UserIdentity";

type Row = FunctionReturnType<typeof api.ledger.listForTeam>["rows"][number];

/** The one name of each source a ledger row comes from, as web's LEDGER_SOURCES. */
const SOURCE_NAME = {
  entry: () => m["ledger.source.entry"](),
  missionClaim: () => m["ledger.source.missionClaim"](),
  adjustment: () => m["ledger.source.adjustment"](),
} satisfies Record<Row["sourceKind"], () => string>;

/** A signed amount in the app's locale: "+20", "-5". Amounts are never zero; as on web. */
export function signedAmount(amount: number) {
  return new Intl.NumberFormat(getLocale(), { signDisplay: "exceptZero" }).format(amount);
}

/**
 * The screen a ledger row's `href` (relative to its Competition) opens: an
 * Entry's or a MissionClaim's detail, as web's `ledgerTarget`. Anything else
 * has none, and the row stays unlinked.
 */
function ledgerTarget(href: string | undefined): Href | undefined {
  const entry = href?.match(/^entries\/([^/]+)$/);
  if (entry) return { pathname: "/entries/[entryId]", params: { entryId: entry[1]! } };
  const claim = href?.match(/^missions\/[^/]+\/claims\/([^/]+)$/);
  if (claim) return { pathname: "/claims/[claimId]", params: { claimId: claim[1]! } };
  return undefined;
}

/**
 * One Ledger row (docs/design/components.md#domain-components): its signed
 * points in tabular-nums, its User or "Team", its source (the label an Entry or
 * Mission gives it), when it happened (the time alone under its posted day's heading, the
 * date too when `dated`), and its Basis, the reason it was posted (authored,
 * so never translated). A Reversal reads "Reversal of {source}" with its amount
 * muted; the original it undid shows a muted "Reversed". The row is one stop
 * with a summary label: a link into its source's screen when it has one. Mobile
 * has no Reverse: Adjustments are posted and reversed on web.
 */
export function LedgerRow({
  row,
  timezone,
  dated = false,
  ref,
}: {
  row: Row;
  timezone: string;
  dated?: boolean;
  ref?: Ref<View>;
}) {
  const href = ledgerTarget(row.href);
  const parts = ledgerParts(row, timezone, dated);
  const label = [
    parts.amount,
    whoName(row.user),
    parts.source,
    parts.when,
    row.reason,
    row.reversed && m["ledger.reversed"](),
  ]
    .filter(Boolean)
    .join(", ");

  const className = "min-h-12 gap-1 border-b border-border py-3";
  if (href === undefined) {
    return (
      <View ref={ref} accessible aria-label={label} className={className}>
        <LedgerRowBody row={row} parts={parts} linked={false} />
      </View>
    );
  }
  return (
    <Link href={href} asChild>
      <Pressable
        ref={ref}
        role="link"
        aria-label={label}
        className={`${className} active:bg-accent`}
      >
        <LedgerRowBody row={row} parts={parts} linked />
      </Pressable>
    </Link>
  );
}

type Parts = { amount: string; source: string; when: string };

// The texts a row shows and reads: its signed amount, its source (named as a Reversal of one), when.
function ledgerParts(row: Row, timezone: string, dated: boolean): Parts {
  const source = row.label ?? SOURCE_NAME[row.sourceKind]();
  return {
    amount: signedAmount(row.amount),
    source: row.reversal ? m["ledger.reversalOf"]({ source }) : source,
    when: (dated ? formatInstant : formatTime)(row.occurredAt, timezone),
  };
}

function LedgerRowBody({ row, parts, linked }: { row: Row; parts: Parts; linked: boolean }) {
  const amountColour = row.reversal ? "text-muted-foreground" : "text-foreground";
  return (
    <>
      <View className="flex-row items-center gap-3">
        <View className="shrink">
          <LedgerWho user={row.user} />
        </View>
        <Text className={`ml-auto font-sans text-body font-semibold tabular-nums ${amountColour}`}>
          {parts.amount}
        </Text>
      </View>
      <LedgerRowMeta parts={parts} linked={linked} reversed={row.reversed} />
      {row.reason !== undefined && (
        <Text className="font-sans text-body font-regular text-foreground">{row.reason}</Text>
      )}
    </>
  );
}

// The source (styled as a link when the row is one), when, and the muted "Reversed" marker.
function LedgerRowMeta({
  parts,
  linked,
  reversed,
}: {
  parts: Parts;
  linked: boolean;
  reversed: boolean | undefined;
}) {
  const sourceLook = linked ? "text-primary underline" : "text-muted-foreground";
  return (
    <View className="flex-row flex-wrap gap-x-2">
      <Text className={`font-sans text-body font-regular ${sourceLook}`}>{parts.source}</Text>
      <Text className="font-sans text-body font-regular text-muted-foreground tabular-nums">
        {parts.when}
      </Text>
      {reversed === true && (
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["ledger.reversed"]()}
        </Text>
      )}
    </View>
  );
}

function whoName(user: Row["user"]) {
  if (user === undefined) return m["ledger.team"]();
  return "deleted" in user ? m["user.deleted"]() : user.displayName;
}

// The member a row credits, or "Team" for a Team-level award.
function LedgerWho({ user }: { user: Row["user"] }) {
  if (user !== undefined) return <UserIdentity user={user} />;
  return <Text className="font-sans font-semibold text-foreground">{m["ledger.team"]()}</Text>;
}
