import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { claimChanges, claimRefusalText, refusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { EvidencePicker } from "~/components/entries/EvidencePicker";
import {
  EvidenceGrid,
  EvidenceThumbnail,
  EvidenceViewer,
  type Viewing,
} from "~/components/entries/EvidenceViewer";
import {
  BackArrow,
  DetailPage,
  Facts,
  History,
  type HistoryRow,
  Section,
  useFirstFieldFocus,
  useInlineEdit,
} from "~/components/DetailParts";
import { ListRow, RowList, rowTitleLink } from "~/components/ListRow";
import { IconButton } from "~/components/ui/icon-button";
import { ClaimReviewActions } from "~/components/missions/ClaimReviewActions";
import { ClaimNoteField, claimRefusals, useClaimDraft } from "~/components/missions/ClaimNote";
import { LinkedEntriesPicker } from "~/components/missions/LinkedEntriesPicker";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { Button } from "~/components/ui/button";
import { InlineAlert } from "~/components/ui/inline-alert";
import { useMutation } from "~/lib/calls";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant, formatRelative } from "~/lib/datetime";
import { useUploadImage } from "~/lib/uploadImage";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";
import { TextLink } from "~/components/ui/text-link";

// Gated by `missionClaims.get`, not by Membership: the Team's members and its
// Reviewers read any status, any signed-in User an approved claim (without its
// Evidence), and everyone else gets not-found.
export const Route = createFileRoute(
  "/c/$competitionId/_signedIn/missions/$missionId/claims/$claimId",
)({
  component: ClaimPage,
  errorComponent: (props) =>
    refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />,
});

type Claim = FunctionReturnType<typeof api.missionClaims.get>;

// docs/design/screens.md#detail-pages-one-column: the back link to the
// Mission, the PageHeader, the creator's and the Reviewer's controls, then
// Details, Linked entries, Evidence and History.
function ClaimPage() {
  const { claimId, missionId, competitionId } = Route.useParams();
  const { competition } = useCompetitionScope();
  const claim = useQuery(api.missionClaims.get, { claimId: claimId as Id<"missionClaims"> });
  const [viewing, setViewing] = useState<Viewing | null>(null);
  // The claimed-at time reads against the moment the page first showed.
  const [now] = useState(Date.now);

  if (claim === undefined) {
    return (
      <DetailPage back={null} header={{ title: m["missionClaim.heading"]() }}>
        <LoadingView />
      </DetailPage>
    );
  }
  // Ids never cross Competitions or Missions.
  if (claim.competitionId !== competition._id || claim.missionId !== missionId) return <NotFound />;
  const timeZone = competition.timezone;

  return (
    <DetailPage
      back={
        <TextLink
          to="/c/$competitionId/missions/$missionId"
          params={{ competitionId, missionId }}
          className="self-start"
        >
          <BackArrow />
          {claim.missionTitle}
        </TextLink>
      }
      header={{
        title: m["missionClaim.heading"](),
        badge: <Badge {...statusBadge("claim", claim.status)} />,
        meta: `${claim.teamName} · ${m["missionClaim.claimedAt"]({ date: formatRelative(claim.createdAt, now) })}`,
      }}
      controls={
        <>
          <ClaimReviewActions claim={claim} />
          <ClaimManagement claim={claim} timeZone={timeZone} onView={setViewing} />
        </>
      }
    >
      <ClaimDetails claim={claim} />
      <LinkedEntries claim={claim} timeZone={timeZone} />
      <ClaimEvidence claim={claim} onView={setViewing} />
      <Section title={m["detail.history"]()}>
        <History rows={historyOf(claim)} timeZone={timeZone} />
      </Section>
      <EvidenceViewer viewing={viewing} onClose={() => setViewing(null)} />
    </DetailPage>
  );
}

// The note and the rejection reason, when the claim has either.
function ClaimDetails({ claim }: { claim: Claim }) {
  if (claim.note === undefined && claim.rejectionReason === undefined) return null;
  return (
    <Section title={m["detail.details"]()}>
      <Facts
        facts={[
          claim.note !== undefined && [m["detail.note"](), claim.note],
          claim.rejectionReason !== undefined && [
            m["detail.rejectionReason"](),
            claim.rejectionReason,
          ],
        ]}
      />
    </Section>
  );
}

/** Claimed (or recorded by a Reviewer), then the review, as History rows. */
function historyOf(claim: Claim): HistoryRow[] {
  const rows: HistoryRow[] = [
    {
      at: claim.createdAt,
      text:
        claim.initiator === "reviewer"
          ? m["detail.historyRecordedByReviewer"]()
          : m["detail.historyClaimed"](),
    },
  ];
  // A Reviewer's own record is approved as it is made.
  if (claim.reviewedAt !== undefined && claim.initiator !== "reviewer") {
    if (claim.status === "approved")
      rows.push({ at: claim.reviewedAt, text: m["detail.historyApproved"]() });
    if (claim.status === "rejected")
      rows.push({ at: claim.reviewedAt, text: m["detail.historyRejected"]() });
  }
  return rows;
}

function LinkedEntries({ claim, timeZone }: { claim: Claim; timeZone: string }) {
  return (
    <Section title={m["missionClaim.linkedEntries"]()}>
      {claim.linkedEntries.length === 0 ? (
        <p className="text-body text-muted-foreground">{m["missionClaim.noLinked"]()}</p>
      ) : (
        <RowList label={m["missionClaim.linkedEntries"]()}>
          {claim.linkedEntries.map((entry) => (
            <ListRow
              key={entry.entryId}
              title={
                <Link
                  to="/c/$competitionId/entries/$entryId"
                  params={{ competitionId: claim.competitionId, entryId: entry.entryId }}
                  className={rowTitleLink}
                >
                  {entry.tierLabel}
                </Link>
              }
              status={<Badge {...statusBadge("entry", entry.status)} />}
              meta={formatInstant(entry.occurredAt, timeZone)}
            />
          ))}
        </RowList>
      )}
    </Section>
  );
}

// Absent for a viewer who may not see the Evidence, and when there is none.
function ClaimEvidence({ claim, onView }: { claim: Claim; onView: (viewing: Viewing) => void }) {
  const evidence = claim.evidence ?? [];
  if (evidence.length === 0) return null;
  return (
    <Section title={m["missionClaim.evidence"]()}>
      <EvidenceGrid
        items={evidence.map(({ evidenceId }, i) => ({
          evidenceId,
          label: m["missionClaim.evidenceItem"]({ index: i + 1 }),
          title: m["missionClaim.evidence"](),
          owner: claim.teamName,
        }))}
        onView={onView}
      />
    </Section>
  );
}

// Edit and Withdraw for the creator or Captain while the claim is pending and
// the Competition running (`canEdit`, `canWithdraw`), with the edit form inline.
function ClaimManagement({
  claim,
  timeZone,
  onView,
}: {
  claim: Claim;
  timeZone: string;
  onView: (viewing: Viewing) => void;
}) {
  const edit = useInlineEdit();
  const [withdrawing, setWithdrawing] = useState(false);
  const withdraw = useMutation(api.missionClaims.withdraw);

  if (!claim.canEdit && !claim.canWithdraw) return null;

  const confirmWithdraw = async () => {
    await withdraw({ claimId: claim.claimId });
    toast.success(m["missionClaim.withdrawn"]());
  };

  return (
    <section aria-label={m["missionClaim.edit"]()} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {claim.canEdit && (
          <Button
            ref={edit.editRef}
            variant="secondary"
            aria-expanded={edit.editing}
            onClick={edit.open}
          >
            {m["missionClaim.edit"]()}
          </Button>
        )}
        {claim.canWithdraw && (
          <Button variant="destructive-outline" onClick={() => setWithdrawing(true)}>
            {m["missionClaim.withdraw"]()}
          </Button>
        )}
      </div>
      {edit.editing && claim.canEdit && (
        <EditClaimForm claim={claim} timeZone={timeZone} onView={onView} onDone={edit.close} />
      )}
      <ConfirmDialog
        open={withdrawing}
        title={m["missionClaim.withdrawTitle"]()}
        body={m["missionClaim.withdrawBody"]()}
        confirmLabel={m["missionClaim.withdraw"]()}
        onConfirm={confirmWithdraw}
        onClose={() => setWithdrawing(false)}
      />
    </section>
  );
}

// The note, the links and the Evidence, starting from the claim as it stands:
// each current image can be removed and new ones added. Only what changed is
// sent, the Evidence as the whole kept-plus-new set. A refusal stays in the form.
function EditClaimForm({
  claim,
  timeZone,
  onView,
  onDone,
}: {
  claim: Claim;
  timeZone: string;
  onView: (viewing: Viewing) => void;
  onDone: () => void;
}) {
  const update = useMutation(api.missionClaims.update);
  const uploadImage = useUploadImage(claim.competitionId);
  const initialLinks = claim.linkedEntries.map((entry) => entry.entryId);
  const current = claim.evidence ?? [];
  const [kept, setKept] = useState(current);
  const draft = useClaimDraft({ note: claim.note ?? "", linked: initialLinks });
  const { note, setNote, linked, setLinked, images, setImages } = draft;
  const { error, setError, pending, setPending, formRef, noteError, refuse } = draft;
  useFirstFieldFocus(formRef);

  // The kept images, then the new ones uploaded.
  const evidenceSet = async () => {
    const storageIds = kept.map((item) => item.storageId);
    for (const { file } of images) storageIds.push(await uploadImage(file));
    return storageIds;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const refused = claimRefusals(note, kept.length + images.length);
    setError(refused.form);
    if (refuse(refused.note) || refused.form !== null) return;

    setPending(true);
    try {
      const evidenceChanged = images.length > 0 || kept.length !== current.length;
      const changes = claimChanges(
        { note: claim.note, linkedEntryIds: initialLinks },
        {
          note,
          linkedEntryIds: linked,
          storageIds: evidenceChanged ? await evidenceSet() : undefined,
        },
        { ignoreNoteWhitespace: true },
      );
      if (Object.keys(changes).length > 0) {
        await update({ claimId: claim.claimId, ...changes });
        toast.success(m["missionClaim.saved"]());
      }
      onDone();
    } catch (thrown) {
      setError(claimRefusalText(thrown, "edit"));
      setPending(false);
    }
  };

  return (
    <form
      ref={formRef}
      noValidate
      aria-label={m["missionClaim.edit"]()}
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-6 border-y border-border py-4"
    >
      <ClaimNoteField value={note} onChange={setNote} error={noteError} />
      <LinkedEntriesPicker
        competitionId={claim.competitionId}
        timeZone={timeZone}
        value={linked}
        onChange={setLinked}
      />
      <div className="flex flex-col gap-2">
        {kept.length > 0 && (
          <>
            <p className="text-body font-semibold">{m["missionClaim.currentEvidence"]()}</p>
            <ul className="flex flex-wrap gap-2">
              {current.map((item, i) =>
                kept.includes(item) ? (
                  <li key={item.evidenceId} className="flex items-start gap-1">
                    <EvidenceThumbnail
                      evidenceId={item.evidenceId}
                      label={m["missionClaim.evidenceItem"]({ index: i + 1 })}
                      onOpen={() =>
                        onView({
                          evidenceId: item.evidenceId,
                          title: m["missionClaim.evidence"](),
                          alt: m["missionClaim.evidenceItem"]({ index: i + 1 }),
                        })
                      }
                    />
                    <IconButton
                      size="icon-sm"
                      label={m["entry.removeImageAt"]({ index: i + 1 })}
                      icon={<X aria-hidden="true" />}
                      onClick={() => setKept((now) => now.filter((other) => other !== item))}
                    />
                  </li>
                ) : null,
              )}
            </ul>
          </>
        )}
        <EvidencePicker value={images} onChange={setImages} />
      </div>
      {error !== null && <InlineAlert focus>{error}</InlineAlert>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" pending={pending}>
          {m["missionClaim.saveChanges"]()}
        </Button>
        <Button type="button" variant="secondary" onClick={onDone}>
          {m["common.cancel"]()}
        </Button>
      </div>
    </form>
  );
}
