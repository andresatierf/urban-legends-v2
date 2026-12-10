import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, type ReactNode, useId, useState } from "react";
import { Forbidden, LoadingView, NotFound, RouteError } from "~/components/states";
import {
  CancelRequest,
  MessageField,
  messageArg,
  messageError,
  RequestAnswer,
  usePendingWrite,
} from "~/components/teams/JoinActions";
import { buttonVariants } from "~/components/ui/button";
import { Dialog, DialogActions } from "~/components/ui/dialog";
import { Field } from "~/components/ui/field";
import { InlineAlert } from "~/components/ui/inline-alert";
import { Input } from "~/components/ui/input";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { refusalCode } from "~/lib/refusal";

export const Route = createFileRoute("/c/$competitionId/_signedIn/teams/$teamId/requests")({
  component: RequestsGate,
  // As on the Team page: a deleted Team is refused notFound, inside the shell.
  errorComponent: (props) =>
    refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />,
});

type Pending = FunctionReturnType<typeof api.teams.requests>["requests"][number];

const sectionHeading = "text-title font-semibold";

// teams.requests refuses anyone but the Team's Captain, so it is only asked
// once the gate above has passed.
function RequestsGate() {
  const { teamId } = Route.useParams();
  const { grants } = useCompetitionScope();
  return can(grants, "captainTeam", { teamId }) ? (
    <Requests teamId={teamId as Id<"teams">} />
  ) : (
    <Forbidden />
  );
}

// The Team's pending requests and invites. Every list and the head count are
// live, so an accept visibly grows the Team here without navigating.
function Requests({ teamId }: { teamId: Id<"teams"> }) {
  const { competition } = useCompetitionScope();
  const team = useQuery(api.teams.get, { teamId });
  const pending = useQuery(api.teams.requests, { teamId });

  if (team === undefined || pending === undefined) return <LoadingView />;
  if (team.competitionId !== competition._id) return <NotFound />;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <p className="flex gap-4 text-body">
          <Link
            to="/c/$competitionId/teams/$teamId"
            params={{ competitionId: competition._id, teamId }}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            {team.name}
          </Link>
          <span className="text-muted-foreground">
            {m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}
          </span>
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-heading font-semibold tracking-tight">{m["teams.requests"]()}</h1>
          {competition.status === "registration" && (
            <InviteDialog teamId={teamId} name={team.name} />
          )}
        </div>
      </header>
      <PendingSection
        title={m["teams.incomingRequests"]()}
        empty={m["teams.noRequests"]()}
        rows={pending.requests}
        action={(row) => <RequestAnswer joinRequestId={row.joinRequestId} />}
      />
      <PendingSection
        title={m["teams.sentInvites"]()}
        empty={m["teams.noInvites"]()}
        rows={pending.invites}
        action={(row) => <CancelRequest joinRequestId={row.joinRequestId} />}
      />
    </div>
  );
}

function PendingSection({
  title,
  empty,
  rows,
  action,
}: {
  title: string;
  empty: string;
  rows: Pending[];
  action: (row: Pending) => ReactNode;
}) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <h2 id={headingId} className={sectionHeading}>
        {title}
      </h2>
      {rows.length === 0 ? (
        <p className="text-body text-muted-foreground">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
          {rows.map((row) => (
            <li
              key={row.joinRequestId}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <UserIdentity user={row.user} />
                {row.message !== undefined && (
                  <p className="text-body text-muted-foreground">{row.message}</p>
                )}
              </div>
              {action(row)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function InviteDialog({ teamId, name }: { teamId: Id<"teams">; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog
      trigger={m["teams.invite"]()}
      title={m["teams.inviteTitle"]({ name })}
      open={open}
      onOpenChange={setOpen}
    >
      <InviteForm teamId={teamId} onDone={() => setOpen(false)} />
    </Dialog>
  );
}

// The search is the one manage/roles uses, over Users who may be invited. A
// pick counts only while it is among the current results, so Send never goes
// to someone no longer shown. A duplicate invite is the server's to refuse: an
// alert above the actions, and the dialog stays open.
function InviteForm({ teamId, onDone }: { teamId: Id<"teams">; onDone: () => void }) {
  const invite = useMutation(api.joinRequests.invite);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Id<"users"> | null>(null);
  const [message, setMessage] = useState("");
  const [pickError, setPickError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, run, refused] = usePendingWrite(onDone);
  const [formRef, focusFirstInvalid] = useInvalidFocus();
  const found = useQuery(
    api.teams.searchInvitees,
    query.trim() === "" ? "skip" : { teamId, query },
  );
  const chosen = found?.find((user) => user.userId === picked);

  const send = (event: FormEvent) => {
    event.preventDefault();
    const unpicked = chosen === undefined ? m["teams.pickInviteeFirst"]() : null;
    const refused = messageError(message);
    setPickError(unpicked);
    setError(refused);
    if (unpicked !== null || refused !== null || chosen === undefined) return focusFirstInvalid();
    const sent = messageArg(message);
    run(() =>
      invite({ teamId, userId: chosen.userId, ...(sent !== undefined && { message: sent }) }),
    );
  };

  return (
    <form ref={formRef} noValidate onSubmit={send} className="flex flex-col gap-4">
      <Field label={m["users.search"]()} error={pickError}>
        <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </Field>
      {found !== undefined && found.length === 0 && (
        <p className="text-body text-muted-foreground">{m["users.noMatches"]()}</p>
      )}
      <ul aria-label={m["roles.results"]()} className="flex flex-col gap-1">
        {found?.map((user) => (
          <li key={user.userId}>
            <button
              type="button"
              aria-pressed={user.userId === picked}
              onClick={() => setPicked(user.userId)}
              className={`${buttonVariants({ variant: user.userId === picked ? "secondary" : "ghost" })} h-auto w-full justify-start py-1`}
            >
              <UserIdentity user={user} />
            </button>
          </li>
        ))}
      </ul>
      <MessageField value={message} onChange={setMessage} error={error} />
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      <DialogActions submit={m["teams.send"]()} pending={pending} />
    </form>
  );
}
