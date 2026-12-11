import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQueries } from "convex/react";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Text } from "react-native";
import { formatInstant } from "../../../competition/format";
import { Badge } from "../../../components/Badge";
import { ButtonLink } from "../../../components/Button";
import {
  DetailScreen,
  DetailsSection,
  type Fact,
  History,
  Section,
} from "../../../components/DetailScreen";
import { Loading } from "../../../components/Loading";
import { type Entry as EntryView, EntryActions } from "../../../entries/EntryEditing";
import { displayName } from "../../../entries/EntryFields";
import { ENTRY_STATUS_LABEL, ENTRY_STATUS_TONE } from "../../../entries/EntryParts";
import { EntryRoster } from "../../../entries/EntryRoster";
import { EvidenceGrid } from "../../../entries/EvidenceThumbnail";
import { unlessLeaving } from "../../../entries/leaving";
import { useSession } from "../../../session/session";

type Participation = EntryView["participations"][number];

// One Entry, gated by entries.get rather than by Membership: the Team's members
// and its reviewers read it at any status, any signed-in User once approved.
// Anyone else gets notFound, which useQuery throws to the (app) ErrorBoundary.
// Evidence ids come only with viewEvidence, so a stranger sees no Evidence.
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
  const [leaving, setLeaving] = useState(false);
  const session = useSession();

  const entry = unlessLeaving(result, leaving);
  if (entry === undefined || session.state !== "signedIn") return <Loading />;
  return <EntryPage entry={entry} viewerId={session.viewer.user._id} onLeaving={setLeaving} />;
}

function EntryPage({
  entry,
  viewerId,
  onLeaving,
}: {
  entry: EntryView;
  viewerId: string;
  onLeaving: (leaving: boolean) => void;
}) {
  const own = entry.participations.find((p) => p.userId === viewerId);
  const owesPart = own !== undefined && !own.fulfilled;

  return (
    <DetailScreen
      title={entry.tierLabel}
      badge={
        <Badge tone={ENTRY_STATUS_TONE[entry.status]} label={ENTRY_STATUS_LABEL[entry.status]()} />
      }
      meta={owesPart ? m["entry.needsYourPart"]() : undefined}
      footer={fulfilAction(entry, own)}
    >
      <DetailsSection facts={entryFacts(entry)} />
      <Section title={m["entry.roster"]()}>
        <EntryRoster participations={entry.participations} viewerId={viewerId} />
      </Section>
      <EntryEvidence participations={entry.participations} />
      <History rows={entryHistory(entry)} />
      <EntryActions entry={entry} onLeaving={onLeaving} />
    </DetailScreen>
  );
}

function entryFacts(entry: EntryView): Fact[] {
  const creator = entry.participations.find((p) => p.userId === entry.createdBy);
  const when = `${formatInstant(entry.occurredAt, entry.timezone)} · ${m["competition.timesIn"]({ timezone: entry.timezone })}`;
  return [
    [m["entry.recordedBy"](), creator && displayName(creator.user)],
    [m["entry.when"](), when],
    [m["entry.descriptionFact"](), entry.description],
    [m["entry.reason"](), entry.rejectionReason],
  ];
}

/**
 * All of the Entry's Evidence in one grid, each captioned with its owner.
 * Absent for a viewer without viewEvidence, whose roster carries no ids.
 */
function EntryEvidence({ participations }: { participations: Participation[] }) {
  if (participations.every((p) => p.evidenceIds === undefined)) return null;
  const items = participations.flatMap((p) => {
    const name = displayName(p.user);
    return (p.evidenceIds ?? []).map((evidenceId, index) => ({
      evidenceId,
      label: m["entry.evidenceItem"]({ index: index + 1, name }),
      caption: name,
    }));
  });

  return (
    <Section title={m["entry.evidence"]()}>
      {items.length === 0 ? (
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["entry.noEvidence"]()}
        </Text>
      ) : (
        <EvidenceGrid items={items} />
      )}
    </Section>
  );
}

function entryHistory(entry: EntryView) {
  if (entry.reviewedAt === undefined) return [];
  const at = formatInstant(entry.reviewedAt, entry.timezone);
  return [{ at, text: m["detail.reviewed"]({ status: ENTRY_STATUS_LABEL[entry.status]() }) }];
}

// The one primary action, pinned: Fulfil, or Replace evidence once fulfilled.
function fulfilAction(entry: EntryView, own: Participation | undefined) {
  if (!entry.canFulfil) return undefined;

  return (
    <ButtonLink
      href={{ pathname: "/entries/[entryId]/fulfil", params: { entryId: entry.entryId } }}
      label={own?.fulfilled === true ? m["entry.replaceEvidence"]() : m["entry.fulfil"]()}
      variant="default"
    />
  );
}
