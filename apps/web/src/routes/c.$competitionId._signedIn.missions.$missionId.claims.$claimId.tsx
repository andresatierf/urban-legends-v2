import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { claimChanges, claimIssue, claimRefusalText, refusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { X } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { toast } from "sonner";
import { TextareaField } from "~/components/CompetitionDetailsFields";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { EntryStatusBadge } from "~/components/entries/EntryParts";
import { EvidencePicker, type PickedImage } from "~/components/entries/EvidencePicker";
import {
  EvidenceThumbnail,
  EvidenceViewer,
  type Viewing,
} from "~/components/entries/EvidenceViewer";
import { ClaimReviewActions } from "~/components/missions/ClaimReviewActions";
import { LinkedEntriesPicker } from "~/components/missions/LinkedEntriesPicker";
import { ClaimStatusBadge } from "~/components/missions/PlayerMissionParts";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { Button } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant, formatRelative } from "~/lib/datetime";
import { useUploadImage } from "~/lib/uploadImage";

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

const sectionHeading = "font-heading text-lg font-semibold";

function ClaimPage() {
  const { claimId, missionId } = Route.useParams();
  const { competition } = useCompetitionScope();
  const claim = useQuery(api.missionClaims.get, { claimId: claimId as Id<"missionClaims"> });
  const [viewing, setViewing] = useState<Viewing | null>(null);

  if (claim === undefined) return <LoadingView />;
  // Ids never cross Competitions or Missions.
  if (claim.competitionId !== competition._id || claim.missionId !== missionId) return <NotFound />;
  const timeZone = competition.timezone;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <ClaimHeader claim={claim} />
      <ClaimReviewActions claim={claim} />
      <ClaimManagement claim={claim} timeZone={timeZone} onView={setViewing} />
      <LinkedEntries claim={claim} timeZone={timeZone} />
      <ClaimEvidence evidence={claim.evidence ?? []} onView={setViewing} />
      <EvidenceViewer viewing={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

function ClaimHeader({ claim }: { claim: Claim }) {
  return (
    <header className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {m["missionClaim.heading"]()}
        </h1>
        <ClaimStatusBadge status={claim.status} />
      </div>
      <Link
        to="/c/$competitionId/missions/$missionId"
        params={{ competitionId: claim.competitionId, missionId: claim.missionId }}
        className="w-fit text-primary underline-offset-4 hover:underline"
      >
        {claim.missionTitle}
      </Link>
      <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
        <span>
          {m["missionClaim.claimedAt"]({ date: formatRelative(claim.createdAt, Date.now()) })}
        </span>
        {claim.initiator === "reviewer" && <span>{m["missionClaim.recordedByReviewer"]()}</span>}
      </p>
      {claim.rejectionReason !== undefined && (
        <p className="text-sm text-destructive">
          {m["entry.rejectionReason"]({ reason: claim.rejectionReason })}
        </p>
      )}
      {claim.note !== undefined && <p className="whitespace-pre-line">{claim.note}</p>}
    </header>
  );
}

function LinkedEntries({ claim, timeZone }: { claim: Claim; timeZone: string }) {
  return (
    <section aria-labelledby="claim-linked" className="flex flex-col gap-2">
      <h2 id="claim-linked" className={sectionHeading}>
        {m["missionClaim.linkedEntries"]()}
      </h2>
      {claim.linkedEntries.length === 0 ? (
        <p className="text-sm text-muted-foreground">{m["missionClaim.noLinked"]()}</p>
      ) : (
        <ul
          aria-label={m["missionClaim.linkedEntries"]()}
          className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10"
        >
          {claim.linkedEntries.map((entry) => (
            <li key={entry.entryId} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <Link
                to="/c/$competitionId/entries/$entryId"
                params={{ competitionId: claim.competitionId, entryId: entry.entryId }}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {entry.tierLabel}
              </Link>
              <span className="text-sm text-muted-foreground">
                {formatInstant(entry.occurredAt, timeZone)}
              </span>
              <EntryStatusBadge status={entry.status} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Absent for a viewer who may not see the Evidence, and empty when there is none.
function ClaimEvidence({
  evidence,
  onView,
}: {
  evidence: NonNullable<Claim["evidence"]>;
  onView: (viewing: Viewing) => void;
}) {
  if (evidence.length === 0) return null;
  return (
    <section aria-labelledby="claim-evidence" className="flex flex-col gap-2">
      <h2 id="claim-evidence" className={sectionHeading}>
        {m["missionClaim.evidence"]()}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {evidence.map(({ evidenceId }, i) => {
          const label = m["missionClaim.evidenceItem"]({ index: i + 1 });
          return (
            <li key={evidenceId}>
              <EvidenceThumbnail
                evidenceId={evidenceId}
                label={label}
                onOpen={() =>
                  onView({ evidenceId, title: m["missionClaim.evidence"](), alt: label })
                }
              />
            </li>
          );
        })}
      </ul>
    </section>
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
  const [editing, setEditing] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const withdraw = useMutation(api.missionClaims.withdraw);

  if (!claim.canEdit && !claim.canWithdraw) return null;

  const confirmWithdraw = async () => {
    await withdraw({ claimId: claim.claimId });
    setEditing(false);
    toast.success(m["missionClaim.withdrawn"]());
  };

  return (
    <section aria-label={m["missionClaim.edit"]()} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {claim.canEdit && (
          <Button variant="outline" onClick={() => setEditing(true)} disabled={editing}>
            {m["missionClaim.edit"]()}
          </Button>
        )}
        {claim.canWithdraw && (
          <Button variant="destructive" onClick={() => setWithdrawing(true)}>
            {m["missionClaim.withdraw"]()}
          </Button>
        )}
      </div>
      {editing && claim.canEdit && (
        <EditClaimForm
          claim={claim}
          timeZone={timeZone}
          onView={onView}
          onDone={() => setEditing(false)}
        />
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
  const id = useId();
  const update = useMutation(api.missionClaims.update);
  const uploadImage = useUploadImage(claim.competitionId);
  const initialLinks = claim.linkedEntries.map((entry) => entry.entryId);
  const current = claim.evidence ?? [];
  const [note, setNote] = useState(claim.note ?? "");
  const [linked, setLinked] = useState<Id<"entries">[]>(initialLinks);
  const [kept, setKept] = useState(current);
  const [images, setImages] = useState<PickedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // The kept images, then the new ones uploaded.
  const evidenceSet = async () => {
    const storageIds = kept.map((item) => item.storageId);
    for (const { file } of images) storageIds.push(await uploadImage(file));
    return storageIds;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const issue = claimIssue(note, kept.length + images.length);
    setError(issue);
    if (issue !== null) return;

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
      noValidate
      aria-label={m["missionClaim.edit"]()}
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-6 rounded-lg p-4 ring-1 ring-foreground/10"
    >
      <TextareaField
        id={`${id}-note`}
        label={m["missionClaim.note"]()}
        value={note}
        onChange={setNote}
      />
      <LinkedEntriesPicker
        competitionId={claim.competitionId}
        timeZone={timeZone}
        value={linked}
        onChange={setLinked}
      />
      <div className="flex flex-col gap-2">
        {kept.length > 0 && (
          <>
            <p className="text-sm font-medium">{m["missionClaim.currentEvidence"]()}</p>
            <ul className="flex flex-wrap gap-2">
              {current.map((item, i) =>
                kept.includes(item) ? (
                  <li key={item.evidenceId} className="relative">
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
                    <button
                      type="button"
                      aria-label={m["entry.removeImageAt"]({ index: i + 1 })}
                      onClick={() => setKept((now) => now.filter((other) => other !== item))}
                      className="absolute -top-1.5 -right-1.5 inline-flex size-5 items-center justify-center rounded-full bg-foreground text-background"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </li>
                ) : null,
              )}
            </ul>
          </>
        )}
        <EvidencePicker value={images} onChange={setImages} />
      </div>
      {error !== null && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {m["missionClaim.saveChanges"]()}
        </Button>
        <Button type="button" variant="outline" onClick={onDone}>
          {m["common.cancel"]()}
        </Button>
      </div>
    </form>
  );
}
