import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { EntryManagement, RosterMemberAction } from "~/components/entries/EntryEditing";
import { EvidencePicker, type PickedImage } from "~/components/entries/EvidencePicker";
import { Dialog, DialogActions } from "~/components/ui/dialog";
import {
  EvidenceGrid,
  EvidenceViewer,
  entryEvidenceItems,
  type Viewing,
} from "~/components/entries/EvidenceViewer";
import {
  BackArrow,
  DetailPage,
  Facts,
  History,
  type HistoryRow,
  Section,
} from "~/components/DetailParts";
import { ListRow, RowList } from "~/components/ListRow";
import { TextLink } from "~/components/ui/text-link";
import { ReviewActions } from "~/components/entries/ReviewActions";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { Button } from "~/components/ui/button";
import { UserIdentity, userName } from "~/components/UserIdentity";
import { useMutation } from "~/lib/calls";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { entryTitle, signedAmount } from "~/lib/points";
import { LedgerRow } from "~/components/ledger/Ledger";
import { entryRefusalText, refusalCode } from "@urban-legends/domain";
import { useSession } from "~/lib/session";
import { useUploadImage } from "~/lib/uploadImage";
import { InlineAlert } from "~/components/ui/inline-alert";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";

// Gated by `entries.get`, not by Membership: the Team's members and its
// Reviewers read any status, any signed-in User an approved Entry, and everyone
// else gets not-found.
export const Route = createFileRoute("/c/$competitionId/_signedIn/entries/$entryId")({
  component: EntryPage,
  errorComponent: (props) =>
    refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />,
});

type Entry = FunctionReturnType<typeof api.entries.get>;
type Participation = Entry["participations"][number];

// docs/design/screens.md#detail-pages-one-column: the back link, the
// PageHeader with the viewer's own part as its one action, the creator's and
// the Reviewer's controls, then Details, Roster, Evidence and History.
function EntryPage() {
  const { entryId } = Route.useParams();
  const scope = useCompetitionScope();
  const session = useSession();
  const entry = useQuery(api.entries.get, { entryId: entryId as Id<"entries"> });
  const [viewing, setViewing] = useState<Viewing | null>(null);
  const [fulfilling, setFulfilling] = useState(false);

  if (entry === undefined || session.state !== "signedIn") {
    return (
      <DetailPage back={<BackToList entry={undefined} />} header={{ title: m["detail.entry"]() }}>
        <LoadingView />
      </DetailPage>
    );
  }
  // Ids never cross Competitions: another one's Entry is not this one's.
  if (entry.competitionId !== scope.competition._id) return <NotFound />;
  const viewerId = session.viewer.user._id;
  const own = entry.canFulfil ? entry.participations.find((p) => p.userId === viewerId) : undefined;

  return (
    <DetailPage
      back={<BackToList entry={entry} />}
      header={entryHeader(entry, own, () => setFulfilling(true))}
      controls={
        <>
          <EntryManagement entry={entry} />
          <ReviewActions entry={entry} />
        </>
      }
    >
      <EntryDetails entry={entry} />
      <EntryRoster entry={entry} viewerId={viewerId} />
      <EntryEvidence entry={entry} onView={setViewing} />
      <EntryPoints entry={entry} />

      <Section title={m["detail.history"]()}>
        <History rows={historyOf(entry)} timeZone={entry.timezone} />
      </Section>

      <EvidenceViewer viewing={viewing} onClose={() => setViewing(null)} />
      <FulfilDialog
        open={fulfilling}
        entry={entry}
        fulfilled={own?.fulfilled ?? false}
        onClose={() => setFulfilling(false)}
      />
    </DetailPage>
  );
}

// The PageHeader: its face (points once approved, and Tier), status, "Team · when", and the viewer's own part as
// its one action.
function entryHeader(entry: Entry, own: Participation | undefined, onFulfil: () => void) {
  return {
    title: entryTitle({ tierLabel: entry.tierLabel, points: earned(entry) }),
    badge: entry.status !== "deleted" && <Badge {...statusBadge("entry", entry.status)} />,
    meta: (
      <>
        {entry.teamName} ·{" "}
        <time dateTime={new Date(entry.occurredAt).toISOString()}>
          {formatInstant(entry.occurredAt, entry.timezone)}
        </time>
      </>
    ),
    action: own !== undefined && (
      <Button variant={own.fulfilled ? "secondary" : "default"} onClick={onFulfil}>
        {own.fulfilled ? m["entry.replaceEvidence"]() : m["entry.fulfil"]()}
      </Button>
    ),
  };
}

// What an approved Entry earned now, net of any Reversals; nothing before it is approved.
function earned(entry: Entry): number | undefined {
  if (entry.status !== "approved") return undefined;
  return entry.ledger.reduce((sum, row) => sum + row.amount, 0);
}

// The Ledger rows the Entry produced, newest first: each member's share and any Reversal,
// marked VOID, so its points trace back to the Ledger. Then the way to the Team's history.
function EntryPoints({ entry }: { entry: Entry }) {
  const { competition } = useCompetitionScope();
  if (entry.ledger.length === 0) return null;
  const net = entry.ledger.reduce((sum, row) => sum + row.amount, 0);
  return (
    <Section title={m["detail.points"]()} lead={m["ledger.dayNet"]({ amount: signedAmount(net) })}>
      <RowList label={m["detail.points"]()}>
        {entry.ledger.map((row) => (
          <LedgerRow key={row.ledgerId} row={row} dated timeZone={entry.timezone} />
        ))}
      </RowList>
      <TextLink
        to="/c/$competitionId/teams/$teamId/entries"
        params={{ competitionId: competition._id, teamId: entry.teamId }}
        hash="team-ledger"
        className="self-start"
      >
        {m["entry.ledgerLink"]({ team: entry.teamName })}
      </TextLink>
    </Section>
  );
}

function EntryDetails({ entry }: { entry: Entry }) {
  return (
    <Section title={m["detail.details"]()}>
      <Facts
        facts={[
          [m["detail.recordedBy"](), creatorName(entry)],
          [m["detail.timeZone"](), entry.timezone],
          entry.description !== undefined && [m["detail.description"](), entry.description],
          entry.rejectionReason !== undefined && [
            m["detail.rejectionReason"](),
            entry.rejectionReason,
          ],
        ]}
      />
    </Section>
  );
}

// Each member and their confirmation, with Remove or Withdraw where the viewer may.
function EntryRoster({ entry, viewerId }: { entry: Entry; viewerId: Id<"users"> }) {
  return (
    <Section
      title={m["entry.roster"]()}
      lead={m["entry.fulfilledCount"]({
        count: entry.participations.filter((p) => p.fulfilled).length,
        total: entry.participations.length,
      })}
    >
      <RowList label={m["entry.roster"]()}>
        {entry.participations.map((participation) => (
          <ListRow
            key={participation.participationId}
            title={<UserIdentity user={participation.user} />}
            meta={confirmation(participation, entry.timezone)}
            actions={
              <RosterMemberAction entry={entry} participation={participation} viewerId={viewerId} />
            }
          />
        ))}
      </RowList>
    </Section>
  );
}

// The Team's own members go back to their Entries; anyone else (a Reviewer, a
// stranger reading an approved Entry) to the Team's page.
function BackToList({ entry }: { entry: Entry | undefined }) {
  const { competition, teamId } = useCompetitionScope();
  const competitionId = competition._id;
  if (teamId !== undefined && (entry === undefined || entry.teamId === teamId)) {
    return (
      <TextLink to="/c/$competitionId/entries" params={{ competitionId }} className="self-start">
        <BackArrow />
        {m["section.entries"]()}
      </TextLink>
    );
  }
  if (entry === undefined) return null;
  return (
    <TextLink
      to="/c/$competitionId/teams/$teamId"
      params={{ competitionId, teamId: entry.teamId }}
      className="self-start"
    >
      <BackArrow />
      {entry.teamName}
    </TextLink>
  );
}

function nameOf(entry: Entry, userId: string): string | undefined {
  const participation = entry.participations.find((p) => p.userId === userId);
  return participation === undefined ? undefined : userName(participation.user);
}

function creatorName(entry: Entry): string {
  return nameOf(entry, entry.createdBy) ?? m["user.deleted"]();
}

/** A roster member's confirmation: when they fulfilled their part, or that it is still owed. */
function confirmation(participation: Participation, timeZone: string): string {
  return participation.fulfilledAt === undefined
    ? m["entry.waitingForPart"]()
    : m["entry.fulfilledAt"]({ date: formatInstant(participation.fulfilledAt, timeZone) });
}

/** Recorded, each other member's part, and the review, as History rows. */
function historyOf(entry: Entry): HistoryRow[] {
  const rows: HistoryRow[] = [
    { at: entry.createdAt, text: m["entry.historyRecorded"]({ name: creatorName(entry) }) },
  ];
  for (const p of entry.participations) {
    // The creator's part came with the Entry itself.
    if (p.fulfilledAt === undefined || p.userId === entry.createdBy) continue;
    rows.push({ at: p.fulfilledAt, text: m["entry.historyFulfilled"]({ name: userName(p.user) }) });
  }
  if (entry.reviewedAt !== undefined && entry.status === "approved") {
    rows.push({ at: entry.reviewedAt, text: m["detail.historyApproved"]() });
  }
  if (entry.reviewedAt !== undefined && entry.status === "rejected") {
    rows.push({ at: entry.reviewedAt, text: m["detail.historyRejected"]() });
  }
  return rows;
}

// Every member's Evidence in one grid, captioned with its owner. Absent for a
// viewer who may not see it.
function EntryEvidence({ entry, onView }: { entry: Entry; onView: (viewing: Viewing) => void }) {
  const items = entryEvidenceItems(entry.participations);
  if (items.length === 0) return null;
  return (
    <Section title={m["entry.evidence"]()}>
      <EvidenceGrid items={items} onView={onView} />
    </Section>
  );
}

// Fulfils the viewer's Participation, or replaces its Evidence once fulfilled.
// The count is checked here before any upload; a server refusal stays in the
// dialog.
function FulfilDialog({
  open,
  entry,
  fulfilled,
  onClose,
}: {
  open: boolean;
  entry: Entry;
  fulfilled: boolean;
  onClose: () => void;
}) {
  const options = useQuery(
    api.entries.formOptions,
    open ? { competitionId: entry.competitionId } : "skip",
  );
  const fulfil = useMutation(api.entries.fulfil);
  const uploadImage = useUploadImage(entry.competitionId);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const close = () => {
    setImages([]);
    setError(null);
    onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (options === undefined) return;
    const { min, max } = options.evidencePerParticipation;
    if (images.length < min || images.length > max) {
      setError(m["error.invalidEvidenceCount.range"]({ min, max }));
      return;
    }

    setPending(true);
    try {
      const storageIds = [];
      for (const { file } of images) storageIds.push(await uploadImage(file));
      await fulfil({ entryId: entry.entryId, storageIds });
      toast.success(m["entry.evidenceSubmitted"]());
      close();
    } catch (thrown) {
      setError(entryRefusalText(thrown, { timeZone: entry.timezone, memberName: () => undefined }));
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && close()}
      title={fulfilled ? m["entry.replaceTitle"]() : m["entry.fulfilTitle"]()}
    >
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <EvidencePicker value={images} onChange={setImages} />
        <InlineAlert focus>{error}</InlineAlert>
        <DialogActions submit={m["entry.submitEvidence"]()} pending={pending} />
      </form>
    </Dialog>
  );
}
