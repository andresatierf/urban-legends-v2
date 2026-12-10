import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { JOIN_MESSAGE_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, type ReactNode, useId, useState } from "react";
import { input } from "~/components/CompetitionDetailsFields";
import { Button } from "~/components/ui/button";
import { type Refused, Refusal, useRefusal } from "~/components/Refusal";
import { Dialog, DialogActions } from "~/components/ui/dialog";

// The joining controls the Teams list and the Overview share, and the message
// field the Captain's Invite dialog reuses. Every read they
// sit on is live, so a write only reports a refusal: the rows, the scope and
// the shell follow the stored outcome by themselves.

type TeamRow = FunctionReturnType<typeof api.teams.listForViewer>["teams"][number];
type JoinRequestId = Id<"joinRequests">;

const note = "text-body text-muted-foreground";

// One write at a time from a control; a refusal is an alert beside it, which takes focus.
function usePendingWrite() {
  const [pending, setPending] = useState(false);
  const { refused, refuse, clear } = useRefusal();
  const run = (write: () => Promise<unknown>) => {
    setPending(true);
    clear();
    write()
      .catch(refuse)
      .finally(() => setPending(false));
  };
  return [pending, run, refused] as const;
}

function WithRefusal({ refused, children }: { refused: Refused; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Refusal refused={refused} />
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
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

function Answer({
  joinRequestId,
  rejectLabel,
}: {
  joinRequestId: JoinRequestId;
  rejectLabel: string;
}) {
  const accept = useMutation(api.joinRequests.accept);
  const reject = useMutation(api.joinRequests.reject);
  const [pending, run, refused] = usePendingWrite();
  return (
    <WithRefusal refused={refused}>
      <Button disabled={pending} onClick={() => run(() => accept({ joinRequestId }))}>
        {m["teams.accept"]()}
      </Button>
      <Button
        variant="outline"
        disabled={pending}
        onClick={() => run(() => reject({ joinRequestId }))}
      >
        {rejectLabel}
      </Button>
    </WithRefusal>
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
  const [pending, run, refused] = usePendingWrite();
  return (
    <WithRefusal refused={refused}>
      <Button
        variant="outline"
        disabled={pending}
        onClick={() => run(() => cancel({ joinRequestId }))}
      >
        {m["common.cancel"]()}
      </Button>
    </WithRefusal>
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
      <label htmlFor={id} className="text-body font-semibold">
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
        <p role="alert" className="text-body text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** Request, and the dialog that asks to join the Team with an optional message. */
function RequestDialog({ teamId, name }: { teamId: Id<"teams">; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog
      trigger={m["teams.request"]()}
      title={m["teams.requestTitle"]({ name })}
      open={open}
      onOpenChange={setOpen}
    >
      <RequestForm teamId={teamId} onDone={() => setOpen(false)} />
    </Dialog>
  );
}

// An over-long message is refused inline without a write (docs/layouts/web.md
// section 2). The dialog closes once the request is sent; a refusal stays in it
// as an alert above the actions.
function RequestForm({ teamId, onDone }: { teamId: Id<"teams">; onDone: () => void }) {
  const request = useMutation(api.joinRequests.request);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { refused, refuse, clear } = useRefusal();

  const send = (event: FormEvent) => {
    event.preventDefault();
    const refused = messageError(message);
    setError(refused);
    if (refused !== null) return;
    const sent = messageArg(message);
    setPending(true);
    clear();
    request({ teamId, ...(sent !== undefined && { message: sent }) })
      .then(onDone, refuse)
      .finally(() => setPending(false));
  };

  return (
    <form noValidate onSubmit={send} className="flex flex-col gap-4">
      <MessageField value={message} onChange={setMessage} error={error} />
      <Refusal refused={refused} />
      <DialogActions submit={m["teams.send"]()} pending={pending} />
    </form>
  );
}
