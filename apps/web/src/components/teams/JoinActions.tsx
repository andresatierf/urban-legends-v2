import { Dialog } from "@base-ui/react/dialog";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { JOIN_MESSAGE_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, type ReactNode, useId, useState } from "react";
import { input } from "~/components/CompetitionDetailsFields";
import { Button, buttonVariants } from "~/components/ui/button";
import { toastRefusal } from "~/lib/refusal";

// The joining controls the Teams list and the Overview share, and the dialog
// frame and message field the Captain's Invite dialog reuses. Every read they
// sit on is live, so a write only reports a refusal: the rows, the scope and
// the shell follow the stored outcome by themselves.

type TeamRow = FunctionReturnType<typeof api.teams.listForViewer>["teams"][number];
type JoinRequestId = Id<"joinRequests">;

const note = "text-sm text-muted-foreground";

// One write at a time from a control; a refusal is a toast.
function usePendingWrite() {
  const [pending, setPending] = useState(false);
  const run = (write: () => Promise<unknown>) => {
    setPending(true);
    write()
      .catch(toastRefusal)
      .finally(() => setPending(false));
  };
  return [pending, run] as const;
}

/**
 * A signed-in Spectator's action for one row of the Teams list in registration.
 * A pending invite or request outranks Full, so it stays answerable and
 * cancellable: accepting onto a full Team is the server's call. A closed Team
 * gets nothing more than its JoinPolicy label, which already reads Invite only.
 */
export function RowAction({ team }: { team: TeamRow }) {
  const { relation } = team;
  if (relation === undefined || relation.kind === "member") return null;
  if (relation.kind === "invited") {
    return (
      <div className="flex items-center gap-2">
        <span className={note}>{m["teams.invited"]()}</span>
        <InviteAnswer joinRequestId={relation.joinRequestId} />
      </div>
    );
  }
  if (relation.kind === "requested") {
    return (
      <div className="flex items-center gap-2">
        <span className={note}>{m["teams.requested"]()}</span>
        <CancelRequest joinRequestId={relation.joinRequestId} />
      </div>
    );
  }
  if (relation.kind === "rejected") return <span className={note}>{m["teams.rejected"]()}</span>;
  if (team.memberCount >= team.max) return <span className={note}>{m["teams.full"]()}</span>;
  if (team.joinPolicy === "closed") return null;
  return <RequestDialog teamId={team.teamId} name={team.name} />;
}

function Answer({ joinRequestId, rejectLabel }: { joinRequestId: JoinRequestId; rejectLabel: string }) {
  const accept = useMutation(api.joinRequests.accept);
  const reject = useMutation(api.joinRequests.reject);
  const [pending, run] = usePendingWrite();
  return (
    <div className="flex items-center gap-2">
      <Button disabled={pending} onClick={() => run(() => accept({ joinRequestId }))}>
        {m["teams.accept"]()}
      </Button>
      <Button variant="outline" disabled={pending} onClick={() => run(() => reject({ joinRequestId }))}>
        {rejectLabel}
      </Button>
    </div>
  );
}

/** The invitee's answer to a Team's invite: Accept, or Decline, which locks nothing. */
export function InviteAnswer({ joinRequestId }: { joinRequestId: JoinRequestId }) {
  return <Answer joinRequestId={joinRequestId} rejectLabel={m["teams.decline"]()} />;
}

/** The Captain's answer to a User's request: Accept, or Reject, which locks them out. */
export function RequestAnswer({ joinRequestId }: { joinRequestId: JoinRequestId }) {
  return <Answer joinRequestId={joinRequestId} rejectLabel={m["teams.reject"]()} />;
}

/** Withdraws a pending JoinRequest by the side that sent it: a User's request or a Team's invite. */
export function CancelRequest({ joinRequestId }: { joinRequestId: JoinRequestId }) {
  const cancel = useMutation(api.joinRequests.cancel);
  const [pending, run] = usePendingWrite();
  return (
    <Button variant="outline" disabled={pending} onClick={() => run(() => cancel({ joinRequestId }))}>
      {m["common.cancel"]()}
    </Button>
  );
}

/**
 * A titled modal opened by a button labelled `trigger`. Its content mounts
 * only while it is open, so a form inside starts empty every time.
 */
export function JoinDialog({
  trigger,
  title,
  open,
  onOpenChange,
  children,
}: {
  trigger: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger className={buttonVariants()}>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-md max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-lg ring-1 ring-foreground/10 outline-none">
          <Dialog.Title className="font-heading text-lg font-semibold">{title}</Dialog.Title>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Cancel and a submit button, closing the dialog they sit in. */
export function DialogActions({ submit, disabled }: { submit: string; disabled: boolean }) {
  return (
    <div className="flex justify-end gap-2">
      <Dialog.Close className={buttonVariants({ variant: "outline" })}>{m["common.cancel"]()}</Dialog.Close>
      <Button type="submit" disabled={disabled}>
        {submit}
      </Button>
    </div>
  );
}

/** The inline refusal for a JoinRequest message, checked trimmed as the server counts it. */
export function messageError(raw: string): string | null {
  return raw.trim().length > JOIN_MESSAGE_MAX ? m["error.invalidMessage"]() : null;
}

/** The message as a write sends it: trimmed, and a blank one left out. */
export function messageArg(raw: string): string | undefined {
  const message = raw.trim();
  return message === "" ? undefined : message;
}

export function MessageField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error: string | null;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {m["teams.message"]()}
      </label>
      <textarea
        id={id}
        value={value}
        rows={3}
        onChange={(event) => onChange(event.target.value)}
        className={`${input} max-w-none py-2`}
      />
      {error !== null && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** Request, and the dialog that asks to join the Team with an optional message. */
export function RequestDialog({ teamId, name }: { teamId: Id<"teams">; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <JoinDialog trigger={m["teams.request"]()} title={m["teams.requestTitle"]({ name })} open={open} onOpenChange={setOpen}>
      <RequestForm teamId={teamId} onDone={() => setOpen(false)} />
    </JoinDialog>
  );
}

// An over-long message is refused inline without a write (docs/layouts/web.md
// section 2). Whatever the server answers, the dialog then closes, as a
// lifecycle step's confirm does.
function RequestForm({ teamId, onDone }: { teamId: Id<"teams">; onDone: () => void }) {
  const request = useMutation(api.joinRequests.request);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const send = (event: FormEvent) => {
    event.preventDefault();
    const refused = messageError(message);
    setError(refused);
    if (refused !== null) return;
    const sent = messageArg(message);
    setPending(true);
    request({ teamId, ...(sent !== undefined && { message: sent }) })
      .catch(toastRefusal)
      .finally(() => {
        setPending(false);
        onDone();
      });
  };

  return (
    <form noValidate onSubmit={send} className="flex flex-col gap-4">
      <MessageField value={message} onChange={setMessage} error={error} />
      <DialogActions submit={m["teams.send"]()} disabled={pending} />
    </form>
  );
}
