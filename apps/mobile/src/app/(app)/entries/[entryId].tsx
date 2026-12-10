import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQueries } from "convex/react";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useRef } from "react";
import { ScrollView, Text, View } from "react-native";
import { formatInstant } from "../../../competition/format";
import { LinkButton } from "../../../components/LinkButton";
import { LoadingView } from "../../../components/LoadingView";
import { type Entry as EntryView, EntryActions } from "../../../entries/EntryEditing";
import { ENTRY_STATUS_LABEL, RosterMark } from "../../../entries/EntryParts";
import { EvidenceStrip } from "../../../entries/EvidenceThumbnail";
import { unlessLeaving } from "../../../entries/leaving";
import { useSession } from "../../../session/session";

type Participation = EntryView["participations"][number];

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

  const entry = unlessLeaving(result, leaving.current);
  if (entry === undefined || session.state !== "signedIn") return <LoadingView />;
  const own = entry.participations.find((p) => p.userId === session.viewer.user._id);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-6">
      <EntryHeader entry={entry} />
      <EntryNotes entry={entry} />
      <FulfilLink entry={entry} own={own} />
      <EntryActions entry={entry} leaving={leaving} />

      <View className="gap-3">
        <Text
          accessibilityRole="header"
          className="font-sans text-title font-semibold text-foreground"
        >
          {m["entry.roster"]()}
        </Text>
        {entry.participations.map((participation) => (
          <View
            key={participation.participationId}
            className="rounded-lg border border-border bg-card p-4"
          >
            <RosterMark member={participation}>
              <EvidenceStrip evidenceIds={participation.evidenceIds} />
            </RosterMark>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function EntryHeader({ entry }: { entry: EntryView }) {
  return (
    <View className="gap-1">
      <View className="flex-row items-start justify-between gap-3">
        <Text
          accessibilityRole="header"
          className="flex-1 font-sans text-heading font-semibold text-foreground"
        >
          {entry.tierLabel}
        </Text>
        <Text className="font-sans font-semibold text-foreground">
          {ENTRY_STATUS_LABEL[entry.status]()}
        </Text>
      </View>
      <Text className="font-sans font-regular text-foreground">
        {formatInstant(entry.occurredAt, entry.timezone)}
      </Text>
      <Text className="font-sans text-body font-regular text-muted-foreground">
        {m["competition.timesIn"]({ timezone: entry.timezone })}
      </Text>
      {entry.reviewedAt !== undefined && (
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["entry.reviewedOn"]({ date: formatInstant(entry.reviewedAt, entry.timezone) })}
        </Text>
      )}
    </View>
  );
}

// The Entry's description and, once rejected, why.
function EntryNotes({ entry }: { entry: EntryView }) {
  return (
    <>
      {entry.description !== undefined && (
        <Text className="font-sans font-regular text-foreground">{entry.description}</Text>
      )}
      {entry.rejectionReason !== undefined && (
        <Text className="font-sans font-regular text-destructive">
          {m["entry.rejectionReason"]({ reason: entry.rejectionReason })}
        </Text>
      )}
    </>
  );
}

function FulfilLink({ entry, own }: { entry: EntryView; own: Participation | undefined }) {
  if (!entry.canFulfil) return null;

  return (
    <LinkButton
      href={{ pathname: "/entries/[entryId]/fulfil", params: { entryId: entry.entryId } }}
      label={own?.fulfilled === true ? m["entry.replaceEvidence"]() : m["entry.fulfil"]()}
    />
  );
}
