import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQueries, useQuery } from "convex/react";
import { Link, useLocalSearchParams } from "expo-router";
import { useMemo, useRef } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { formatInstant } from "../../../competition/format";
import { LinkButton } from "../../../components/LinkButton";
import { LoadingView } from "../../../components/LoadingView";
import { type Entry as EntryView, EntryActions } from "../../../entries/EntryEditing";
import { ENTRY_STATUS_LABEL, RosterMark } from "../../../entries/EntryParts";
import { useSession } from "../../../session/session";

// One Entry, gated by entries.get rather than by Membership: the Team's members
// and its reviewers read it at any status, any signed-in User once approved.
// Anyone else gets notFound, which useQuery throws to the (app) ErrorBoundary.
// Evidence ids come only with viewEvidence, so a stranger sees no thumbnails.
// Times are the Competition's, read from the Entry, not the selected one.
// The viewer's own Delete makes the Entry notFound before the screen has left,
// so while `leaving` is set that refusal waits here instead of reaching the
// boundary; any other refusal is thrown on, as useQuery would.
export default function Entry() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();
  const queries = useMemo(
    () => ({ entry: { query: api.entries.get, args: { entryId: entryId as Id<"entries"> } } }),
    [entryId],
  );
  const result: EntryView | Error | undefined = useQueries(queries).entry;
  const leaving = useRef(false);
  const session = useSession();

  if (result instanceof Error) {
    if (leaving.current) return <LoadingView />;
    throw result;
  }
  const entry = result;
  if (entry === undefined || session.state !== "signedIn") return <LoadingView />;
  const own = entry.participations.find((p) => p.userId === session.viewer.user._id);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-6">
      <View className="gap-1">
        <View className="flex-row items-start justify-between gap-3">
          <Text accessibilityRole="header" className="flex-1 font-heading text-2xl font-semibold text-foreground">
            {entry.tierLabel}
          </Text>
          <Text className="font-sans font-medium text-foreground">{ENTRY_STATUS_LABEL[entry.status]()}</Text>
        </View>
        <Text className="font-sans text-foreground">{formatInstant(entry.occurredAt, entry.timezone)}</Text>
        <Text className="font-sans text-sm text-muted-foreground">
          {m["competition.timesIn"]({ timezone: entry.timezone })}
        </Text>
        {entry.reviewedAt !== undefined && (
          <Text className="font-sans text-sm text-muted-foreground">
            {m["entries.reviewedOn"]({ date: formatInstant(entry.reviewedAt, entry.timezone) })}
          </Text>
        )}
      </View>

      {entry.description !== undefined && <Text className="font-sans text-foreground">{entry.description}</Text>}
      {entry.rejectionReason !== undefined && (
        <Text className="font-sans text-destructive">
          {m["entries.rejectionReason"]({ reason: entry.rejectionReason })}
        </Text>
      )}

      {entry.canFulfil && (
        <LinkButton
          href={{ pathname: "/entries/[entryId]/fulfil", params: { entryId: entry.entryId } }}
          label={own?.fulfilled === true ? m["entries.replaceEvidence"]() : m["entries.fulfil"]()}
        />
      )}
      <EntryActions entry={entry} leaving={leaving} />

      <View className="gap-3">
        <Text accessibilityRole="header" className="font-heading text-lg font-semibold text-foreground">
          {m["entries.roster"]()}
        </Text>
        {entry.participations.map((participation) => (
          <View key={participation.participationId} className="rounded-lg border border-border bg-card p-4">
            <RosterMark member={participation}>
              {participation.evidenceIds !== undefined && participation.evidenceIds.length > 0 && (
                <View className="flex-row flex-wrap gap-2">
                  {participation.evidenceIds.map((evidenceId, index) => (
                    <Thumbnail key={evidenceId} evidenceId={evidenceId} index={index + 1} />
                  ))}
                </View>
              )}
            </RosterMark>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// One item of Evidence, opening the viewer. A gone object (null url) still
// opens it, so the viewer can say so.
function Thumbnail({ evidenceId, index }: { evidenceId: Id<"evidence">; index: number }) {
  const url = useQuery(api.evidence.url, { evidenceId });
  return (
    <Link href={{ pathname: "/evidence/[evidenceId]", params: { evidenceId } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={m["entries.openEvidence"]({ index })}
        className="size-20 overflow-hidden rounded-md bg-muted"
      >
        {typeof url === "string" && <Image source={{ uri: url }} className="size-20" />}
      </Pressable>
    </Link>
  );
}
