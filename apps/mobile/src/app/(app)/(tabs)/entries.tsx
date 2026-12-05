import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Link, Redirect, router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { formatInstant } from "../../../competition/format";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { LinkButton } from "../../../components/LinkButton";
import { LoadingView } from "../../../components/LoadingView";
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
  if (!("teamId" in viewer) || viewer.teamId === undefined) return <Redirect href="/" />;
  return <TeamEntries />;
}

function TeamEntries() {
  const competition = useCompetition();
  const params = useLocalSearchParams<{ needsMe?: string }>();
  const needsMe = params.needsMe === "1";
  const [limit, setLimit] = useState(PAGE_SIZE);
  const result = useQuery(api.entries.listForTeam, {
    competitionId: competition._id,
    filter: needsMe ? "needsMe" : "all",
    limit,
  });
  // Show more and the toggle change the query's args, which drops the result
  // to undefined until the new page arrives; the last page stays up meanwhile.
  const last = useRef<Page | undefined>(undefined);
  if (result !== undefined) last.current = result;
  const page = result ?? last.current;

  const toggle = (on: boolean) => {
    setLimit(PAGE_SIZE);
    router.setParams({ needsMe: on ? "1" : undefined });
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-6">
      {competition.status === "active" && <LinkButton href="/entries/new" label={m["entries.recordEntry"]()} />}
      <View className="flex-row items-center justify-between gap-3">
        <Text className="font-sans text-foreground">{m["entries.needsMe"]()}</Text>
        <Switch accessibilityLabel={m["entries.needsMe"]()} value={needsMe} onValueChange={toggle} />
      </View>
      <Text className="font-sans text-sm text-muted-foreground">
        {m["competition.timesIn"]({ timezone: competition.timezone })}
      </Text>
      {page === undefined ? (
        <LoadingView />
      ) : page.rows.length === 0 ? (
        <View className="gap-1">
          <Text accessibilityRole="header" className="font-heading text-lg font-semibold text-foreground">
            {m["entries.emptyTitle"]()}
          </Text>
          <Text className="font-sans text-muted-foreground">
            {needsMe ? m["entries.needsMeEmptyBody"]() : m["entries.emptyBody"]()}
          </Text>
        </View>
      ) : (
        page.rows.map((row) => <EntryRow key={row.entryId} row={row} timezone={competition.timezone} />)
      )}
      {page?.hasMore === true && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setLimit((current) => current + PAGE_SIZE)}
          className="items-center rounded-md border border-border px-4 py-3"
        >
          <Text className="font-sans font-medium text-foreground">{m["entries.showMore"]()}</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

function EntryRow({ row, timezone }: { row: Row; timezone: string }) {
  return (
    <Link href={{ pathname: "/entries/[entryId]", params: { entryId: row.entryId } }} asChild>
      <Pressable
        testID={`entry-${row.entryId}`}
        accessibilityRole="link"
        className="gap-3 rounded-lg border border-border bg-card p-4"
      >
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <Text className="font-sans font-medium text-card-foreground">{row.tierLabel}</Text>
            <Text className="font-sans text-sm text-muted-foreground">{formatInstant(row.occurredAt, timezone)}</Text>
          </View>
          <Text className="font-sans text-sm font-medium text-card-foreground">{ENTRY_STATUS_LABEL[row.status]()}</Text>
        </View>
        {row.rejectionReason !== undefined && (
          <Text className="font-sans text-sm text-destructive">
            {m["entries.rejectionReason"]({ reason: row.rejectionReason })}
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
