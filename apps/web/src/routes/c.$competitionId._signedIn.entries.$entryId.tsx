import { Dialog } from "@base-ui/react/dialog";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";
import { EntryManagement, RosterMemberAction } from "~/components/entries/EntryEditing";
import { EntryStatusBadge, FulfilledMark } from "~/components/entries/EntryParts";
import { EvidencePicker, type PickedImage } from "~/components/entries/EvidencePicker";
import { ReviewActions } from "~/components/entries/ReviewActions";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { Button, buttonVariants } from "~/components/ui/button";
import { UserIdentity, userName } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { entryRefusalText, refusalCode } from "~/lib/refusal";
import { useSession } from "~/lib/session";
import { useUploadImage } from "~/lib/uploadImage";

// Gated by `entries.get`, not by Membership: the Team's members and its
// Reviewers read any status, any signed-in User an approved Entry, and everyone
// else gets not-found.
export const Route = createFileRoute("/c/$competitionId/_signedIn/entries/$entryId")({
  component: EntryPage,
  errorComponent: (props) => (refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />),
});

type Entry = FunctionReturnType<typeof api.entries.get>;
type Participation = Entry["participations"][number];
type Viewing = { evidenceId: Id<"evidence">; index: number; name: string };

const popup =
  "fixed top-1/2 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-lg ring-1 ring-foreground/10 outline-none";

function EntryPage() {
  const { entryId } = Route.useParams();
  const { competition } = useCompetitionScope();
  const session = useSession();
  const entry = useQuery(api.entries.get, { entryId: entryId as Id<"entries"> });
  const [viewing, setViewing] = useState<Viewing | null>(null);
  const [fulfilling, setFulfilling] = useState(false);

  if (entry === undefined || session.state !== "signedIn") return <LoadingView />;
  // Ids never cross Competitions: another one's Entry is not this one's.
  if (entry.competitionId !== competition._id) return <NotFound />;
  const viewerId = session.viewer.user._id;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{entry.tierLabel}</h1>
          {entry.status !== "deleted" && <EntryStatusBadge status={entry.status} />}
        </div>
        <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
          <time dateTime={new Date(entry.occurredAt).toISOString()}>{formatInstant(entry.occurredAt, entry.timezone)}</time>
          <span>{m["competition.timesIn"]({ timezone: entry.timezone })}</span>
        </p>
        {entry.description !== undefined && <p>{entry.description}</p>}
        {entry.rejectionReason !== undefined && (
          <p className="text-sm text-destructive">{m["entries.rejectionReason"]({ reason: entry.rejectionReason })}</p>
        )}
      </header>

      <EntryManagement entry={entry} />
      <ReviewActions entry={entry} />

      <section aria-labelledby="entry-roster" className="flex flex-col gap-2">
        <h2 id="entry-roster" className="font-heading text-lg font-semibold">
          {m["entries.roster"]()}
        </h2>
        <ul aria-label={m["entries.roster"]()} className="flex flex-col divide-y divide-border rounded-md border border-border">
          {entry.participations.map((participation) => (
            <ParticipationRow
              key={participation.participationId}
              participation={participation}
              own={participation.userId === viewerId && entry.canFulfil}
              onView={setViewing}
              onFulfil={() => setFulfilling(true)}
              action={<RosterMemberAction entry={entry} participation={participation} viewerId={viewerId} />}
            />
          ))}
        </ul>
      </section>

      <EvidenceViewer viewing={viewing} onClose={() => setViewing(null)} />
      <FulfilDialog
        open={fulfilling}
        entry={entry}
        fulfilled={entry.participations.some((p) => p.userId === viewerId && p.fulfilled)}
        onClose={() => setFulfilling(false)}
      />
    </div>
  );
}

function ParticipationRow({
  participation,
  own,
  onView,
  onFulfil,
  action,
}: {
  participation: Participation;
  /** The viewer's own Participation, which they may still fulfil or re-prove. */
  own: boolean;
  onView: (viewing: Viewing) => void;
  onFulfil: () => void;
  /** Remove or Withdraw, when the viewer may. */
  action: ReactNode;
}) {
  const name = userName(participation.user);
  return (
    <li className="flex flex-col gap-3 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <UserIdentity user={participation.user} />
        <FulfilledMark fulfilled={participation.fulfilled} />
        {own && (
          <Button variant={participation.fulfilled ? "outline" : "default"} className="ml-auto" onClick={onFulfil}>
            {participation.fulfilled ? m["entries.replaceEvidence"]() : m["entries.fulfil"]()}
          </Button>
        )}
        <span className={own ? undefined : "ml-auto"}>{action}</span>
      </div>
      {participation.evidenceIds !== undefined && participation.evidenceIds.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {participation.evidenceIds.map((evidenceId, i) => (
            <li key={evidenceId}>
              <EvidenceThumbnail
                evidenceId={evidenceId}
                label={m["entries.evidenceItem"]({ index: i + 1, name })}
                onOpen={() => onView({ evidenceId, index: i + 1, name })}
              />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function EvidenceThumbnail({
  evidenceId,
  label,
  onOpen,
}: {
  evidenceId: Id<"evidence">;
  label: string;
  onOpen: () => void;
}) {
  const url = useQuery(api.evidence.url, { evidenceId });
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onOpen}
      className="block size-20 overflow-hidden rounded-md bg-muted ring-1 ring-foreground/10"
    >
      {typeof url === "string" && <img src={url} alt="" className="size-full object-cover" />}
    </button>
  );
}

// One item of Evidence at full size.
function EvidenceViewer({ viewing, onClose }: { viewing: Viewing | null; onClose: () => void }) {
  return (
    <Dialog.Root open={viewing !== null} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60" />
        <Dialog.Popup className={`${popup} w-3xl`}>
          {viewing !== null && (
            <>
              <Dialog.Title className="font-heading text-lg font-semibold">
                {m["entries.evidenceFrom"]({ name: viewing.name })}
              </Dialog.Title>
              <FullImage evidenceId={viewing.evidenceId} alt={m["entries.evidenceItem"]({ index: viewing.index, name: viewing.name })} />
              <div className="flex justify-end">
                <Dialog.Close className={buttonVariants({ variant: "outline" })}>{m["entries.close"]()}</Dialog.Close>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FullImage({ evidenceId, alt }: { evidenceId: Id<"evidence">; alt: string }) {
  const url = useQuery(api.evidence.url, { evidenceId });
  if (url === undefined) return <p className="text-muted-foreground">{m["common.loading"]()}</p>;
  return <img src={url ?? undefined} alt={alt} className="max-h-[70vh] w-full rounded-md object-contain" />;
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
  const options = useQuery(api.entries.formOptions, open ? { competitionId: entry.competitionId } : "skip");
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
      toast.success(m["entries.evidenceSubmitted"]());
      close();
    } catch (thrown) {
      setError(entryRefusalText(thrown, { timeZone: entry.timezone, memberName: () => undefined }));
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className={`${popup} w-md`}>
          <Dialog.Title className="font-heading text-lg font-semibold">
            {fulfilled ? m["entries.replaceTitle"]() : m["entries.fulfilTitle"]()}
          </Dialog.Title>
          <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
            <EvidencePicker value={images} onChange={setImages} />
            {error !== null && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Dialog.Close className={buttonVariants({ variant: "outline" })}>{m["common.cancel"]()}</Dialog.Close>
              <Button type="submit" disabled={pending || options === undefined}>
                {m["entries.submitEvidence"]()}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
