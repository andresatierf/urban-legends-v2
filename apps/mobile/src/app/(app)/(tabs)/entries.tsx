import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Link, Redirect, router, useLocalSearchParams } from "expo-router";
import { type Ref, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Switch } from "../../../components/Switch";
import { formatInstant } from "../../../competition/format";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { teamIdIn } from "../../../competition/standing";
import { useHeldPage } from "../../../components/heldPage";
import { LinkButton } from "../../../components/LinkButton";
import { LoadingView } from "../../../components/LoadingView";
import { ShowMore, useShownRows } from "../../../components/ShowMore";
import { ENTRY_STATUS_LABEL, RosterMark } from "../../../entries/EntryParts";

type Page = FunctionReturnType<typeof api.entries.listForTeam>;
type Row = Page["rows"][number];

const PAGE_SIZE = 10;

// The viewer's Team's Entries, newest first. "Needs me" lives in the URL
// (`?needsMe=1`), so Home's See all opens the tab with it already on. The tab
// shows only for a Player or Captain; listForTeam refuses anyone without a
// live Team, so a viewer who has none is sent Home before it is read.
export default function Entries() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });

  if (viewer === undefined) return <LoadingView />;
  if (teamIdIn(viewer) === undefined) return <Redirect href="/" />;
  return <TeamEntries />;
}

function TeamEntries() {
  const competition = useCompetition();
  const params = useLocalSearchParams<{ needsMe?: string }>();
  const needsMe = params.needsMe === "1";
  const [limit, setLimit] = useState(PAGE_SIZE);
  // The toggle changes the read's args too; the last page stays up meanwhile.
  const page = useHeldPage(
    useQuery(api.entries.listForTeam, {
      competitionId: competition._id,
      filter: needsMe ? "needsMe" : "all",
      limit,
    }),
  );
  const rows = useShownRows(page, (loaded) => loaded.rows);

  const toggle = (on: boolean) => {
    setLimit(PAGE_SIZE);
    router.setParams({ needsMe: on ? "1" : undefined });
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-6">
      {competition.status === "active" && (
        <LinkButton href="/entries/new" label={m["entry.record"]()} />
      )}
      <View className="flex-row items-center justify-between gap-3">
        <Text className="font-sans font-regular text-foreground">{m["entry.needsMe"]()}</Text>
        <Switch accessibilityLabel={m["entry.needsMe"]()} value={needsMe} onValueChange={toggle} />
      </View>
      <Text className="font-sans text-body font-regular text-muted-foreground">
        {m["competition.timesIn"]({ timezone: competition.timezone })}
      </Text>
      <EntryRows page={page} rows={rows} needsMe={needsMe} timezone={competition.timezone} />
      <ShowMore
        rows={rows}
        hasMore={page?.hasMore}
        label={m["entry.showMore"]()}
        onPress={() => setLimit((current) => current + PAGE_SIZE)}
      />
    </ScrollView>
  );
}

function EntryRows({
  page,
  rows,
  needsMe,
  timezone,
}: {
  page: Page | undefined;
  rows: ReturnType<typeof useShownRows>;
  needsMe: boolean;
  timezone: string;
}) {
  if (page === undefined) return <LoadingView />;
  if (page.rows.length === 0) {
    return (
      <View className="gap-1">
        <Text
          accessibilityRole="header"
          className="font-sans text-title font-semibold text-foreground"
        >
          {m["entry.emptyTitle"]()}
        </Text>
        <Text className="font-sans font-regular text-muted-foreground">
          {needsMe ? m["entry.needsMeEmptyBody"]() : m["entry.emptyBody"]()}
        </Text>
      </View>
    );
  }
  return page.rows.map((row, index) => (
    <EntryRow key={row.entryId} ref={rows.rowRef(index)} row={row} timezone={timezone} />
  ));
}

function EntryRow({ row, timezone, ref }: { row: Row; timezone: string; ref?: Ref<View> }) {
  return (
    <Link href={{ pathname: "/entries/[entryId]", params: { entryId: row.entryId } }} asChild>
      <Pressable
        ref={ref}
        testID={`entry-${row.entryId}`}
        accessibilityRole="link"
        className="gap-3 rounded-lg border border-border bg-card p-4"
      >
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <Text className="font-sans font-semibold text-card-foreground">{row.tierLabel}</Text>
            <Text className="font-sans text-body font-regular text-muted-foreground">
              {formatInstant(row.occurredAt, timezone)}
            </Text>
          </View>
          <Text className="font-sans text-body font-semibold text-card-foreground">
            {ENTRY_STATUS_LABEL[row.status]()}
          </Text>
        </View>
        {row.rejectionReason !== undefined && (
          <Text className="font-sans text-body font-regular text-destructive">
            {m["entry.rejectionReason"]({ reason: row.rejectionReason })}
          </Text>
        )}
        <View className="gap-2">
          {row.roster.map((member) => (
            <RosterMark key={member.userId} member={member} />
          ))}
        </View>
      </Pressable>
    </Link>
  );
}
