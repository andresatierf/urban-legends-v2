import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, type ReactNode, useState } from "react";
import { ListRow, RowList, RowSection } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { EmptyState, Forbidden, LoadingView, NotFound, RouteError } from "~/components/states";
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
import { TextLink } from "~/components/ui/text-link";
import { UserIdentity, userName } from "~/components/UserIdentity";
import { useMutation } from "~/lib/calls";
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

  if (team !== undefined && team.competitionId !== competition._id) return <NotFound />;

  // One header tree in every state, so the route-focused h1 is never remounted
  // when the data arrives (docs/design/screens.md#every-family).
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      {team !== undefined && (
        <TextLink
          to="/c/$competitionId/teams/$teamId"
          params={{ competitionId: competition._id, teamId }}
          className="self-start"
        >
          {team.name}
        </TextLink>
      )}
      <PageHeader
        title={m["teams.requests"]()}
        meta={
          team === undefined ? undefined : (
            <span className="tabular-nums">
              {m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}
            </span>
          )
        }
        action={
          team !== undefined &&
          competition.status === "registration" && <InviteDialog teamId={teamId} name={team.name} />
        }
      />
      {pending === undefined ? <LoadingView /> : <PendingLists pending={pending} />}
    </div>
  );
}

function PendingLists({ pending }: { pending: FunctionReturnType<typeof api.teams.requests> }) {
  return (
    <>
      <PendingSection
        title={m["teams.incomingRequests"]()}
        empty={m["teams.noRequests"]()}
        rows={pending.requests}
        action={(row) => (
          <RequestAnswer joinRequestId={row.joinRequestId} from={userName(row.user)} />
        )}
      />
      <PendingSection
        title={m["teams.sentInvites"]()}
        empty={m["teams.noInvites"]()}
        rows={pending.invites}
        action={(row) => (
          <CancelRequest
            joinRequestId={row.joinRequestId}
            name={m["teams.cancelInviteTo"]({ name: userName(row.user) })}
          />
        )}
      />
    </>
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
  return (
    <RowSection title={title}>
      {rows.length === 0 ? (
        <EmptyState sentence={empty} />
      ) : (
        <RowList label={title}>
          {rows.map((row) => (
            <ListRow
              key={row.joinRequestId}
              title={<UserIdentity user={row.user} />}
              meta={row.message}
              actions={action(row)}
            />
          ))}
        </RowList>
      )}
    </RowSection>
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
