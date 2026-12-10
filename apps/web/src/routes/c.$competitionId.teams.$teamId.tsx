import { Menu } from "@base-ui/react/menu";
import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Ellipsis } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { type JoinPolicy, TeamFields, teamNameIssue } from "~/components/TeamFields";
import { Button, buttonVariants } from "~/components/ui/button";
import { DialogActions, FormDialog } from "~/components/ui/dialog";
import { UserIdentity, userName } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { refusalCode, toastRefusal } from "~/lib/refusal";
import { teamActions } from "~/lib/teamActions";

export const Route = createFileRoute("/c/$competitionId/teams/$teamId")({
  component: TeamPage,
  // teams.get and standings.forTeam refuse a Team the caller may not see, a
  // deleted one included, and useQuery rethrows it here. Caught at this route, it stays inside the shell
  // rather than replacing the Competition's layout.
  errorComponent: (props) =>
    refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />,
});

type Team = FunctionReturnType<typeof api.teams.get>;
type RosterMember = Team["roster"][number];
type TeamPoints = FunctionReturnType<typeof api.standings.forTeam>;
type Confirming =
  | { kind: "leave" | "disband" | "softDelete" }
  | { kind: "transfer" | "remove"; member: RosterMember };

const menuItem =
  "flex cursor-default items-center rounded-sm px-2 py-1.5 text-body outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground";

// One Team and its live roster, Captain first, with its rank and total from the
// Standings aggregate: each member's points, the Users who left with points
// still on it, and its Team-level awards. Only the Competition's managers get a
// deleted Team back, so the flag is theirs alone, and it has no rank. Its Captain also gets
// the way to its requests and invites while the Team is live. Every write lands
// in the live queries, so the page never navigates: a member who leaves stays
// on it as the public view, and a Team gone for the viewer becomes not-found.
function TeamPage() {
  const { competitionId, teamId } = Route.useParams();
  const scope = useCompetitionScope();
  const { competition } = scope;
  const team = useQuery(api.teams.get, { teamId: teamId as Id<"teams"> });
  const points = useQuery(api.standings.forTeam, { teamId: teamId as Id<"teams"> });
  const [confirming, setConfirming] = useState<Confirming | null>(null);
  const [editing, setEditing] = useState(false);

  if (team === undefined || points === undefined) return <LoadingView />;
  // Ids never cross Competitions: another one's Team is not this one's.
  if (team.competitionId !== competition._id) return <NotFound />;
  const at = (ms: number) => formatInstant(ms, competition.timezone);
  const actions = teamActions(
    { status: competition.status, ...scope, ownTeamId: scope.teamId },
    team,
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <TeamHeading team={team} points={points} at={at} />
        <TeamActionBar
          actions={actions}
          onEdit={() => setEditing(true)}
          onConfirm={setConfirming}
        />
      </header>
      {actions.needed > 0 && (
        <p className="rounded-lg bg-muted px-4 py-3 text-body">
          {m["teams.belowMinimum"]({ min: team.teamSize.min, needed: actions.needed })}
        </p>
      )}
      <Roster
        team={team}
        points={points}
        at={at}
        onPick={actions.edit ? (kind, member) => setConfirming({ kind, member }) : undefined}
      />
      <FormerMembers formerMembers={points.formerMembers} />
      <p className="flex gap-4 text-body">
        <span className="text-muted-foreground">{m["teams.teamAwards"]()}</span>
        <span className="tabular-nums">{m["standings.points"]({ count: points.teamAwards })}</span>
      </p>
      <Link
        to="/c/$competitionId/teams/$teamId/entries"
        params={{ competitionId, teamId }}
        className="self-start text-body font-semibold text-primary underline-offset-4 hover:underline"
      >
        {m["teams.ledgerLink"]()}
      </Link>
      <TeamConfirm team={team} confirming={confirming} onClose={() => setConfirming(null)} />
      <EditTeamDialog team={team} open={editing} onClose={() => setEditing(false)} />
    </div>
  );
}

// The name, its deleted flag and the Captain's way to requests, then the
// Team's size, policy, rank and total.
function TeamHeading({
  team,
  points,
  at,
}: {
  team: Team;
  points: TeamPoints;
  at: (ms: number) => string;
}) {
  const { competitionId, teamId } = Route.useParams();
  const { grants } = useCompetitionScope();
  const deleted = team.deletedAt !== undefined;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-heading font-semibold tracking-tight">{team.name}</h1>
        {deleted && (
          <span className="text-caption text-muted-foreground">{m["teams.deletedGroup"]()}</span>
        )}
        {!deleted && can(grants, "captainTeam", { teamId }) && (
          <Link
            to="/c/$competitionId/teams/$teamId/requests"
            params={{ competitionId, teamId }}
            className={`${buttonVariants({ variant: "outline" })} ml-auto`}
          >
            {m["teams.requests"]()}
          </Link>
        )}
      </div>
      <p className="flex gap-4 text-body text-muted-foreground">
        <span>{m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}</span>
        <span>{m[`teams.joinPolicy.${team.joinPolicy}`]()}</span>
      </p>
      <p className="flex gap-4 text-body font-semibold">
        {points.rank !== undefined && <span>{m["standings.rank"]({ rank: points.rank })}</span>}
        <span>{m["standings.points"]({ count: points.total })}</span>
      </p>
      {team.deletedAt !== undefined && (
        <p className="text-body text-muted-foreground">
          {m["teams.deletedOn"]({ date: at(team.deletedAt) })}
        </p>
      )}
    </>
  );
}

function TeamActionBar({
  actions,
  onEdit,
  onConfirm,
}: {
  actions: ReturnType<typeof teamActions>;
  onEdit: () => void;
  onConfirm: (confirming: Confirming) => void;
}) {
  const hintId = useId();
  const { leave, edit, softDelete } = actions;
  if (!edit && !softDelete && leave === null) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {edit && (
        <Button variant="outline" onClick={onEdit}>
          {m["teams.edit"]()}
        </Button>
      )}
      {leave === "transferFirst" && (
        <>
          <Button variant="outline" disabled aria-describedby={hintId}>
            {m["teams.leave"]()}
          </Button>
          <span id={hintId} className="text-body text-muted-foreground">
            {m["teams.transferFirst"]()}
          </span>
        </>
      )}
      {leave === "disband" && (
        <Button variant="destructive-outline" onClick={() => onConfirm({ kind: "disband" })}>
          {m["teams.disband"]()}
        </Button>
      )}
      {leave === "leave" && (
        <Button variant="outline" onClick={() => onConfirm({ kind: "leave" })}>
          {m["teams.leave"]()}
        </Button>
      )}
      {softDelete && (
        <Button variant="destructive-outline" onClick={() => onConfirm({ kind: "softDelete" })}>
          {m["teams.softDelete"]()}
        </Button>
      )}
    </div>
  );
}

// `onPick` is the Captain's menu on each non-Captain member, absent for anyone else.
function Roster({
  team,
  points,
  at,
  onPick,
}: {
  team: Team;
  points: TeamPoints;
  at: (ms: number) => string;
  onPick: ((kind: "transfer" | "remove", member: RosterMember) => void) | undefined;
}) {
  const memberPoints = new Map(points.members.map((member) => [member.userId, member.total]));
  return (
    <section aria-labelledby="team-roster" className="flex flex-col gap-2">
      <h2 id="team-roster" className="text-title font-semibold">
        {m["teams.roster"]()}
      </h2>
      <ul className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
        {team.roster.map((member) => (
          <li key={member.userId} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
            <UserIdentity user={member.user} />
            {member.role === "captain" && (
              <span className="text-caption text-muted-foreground">
                {m["teams.role.captain"]()}
              </span>
            )}
            <span className="ml-auto text-body text-muted-foreground">
              {m["teams.joinedOn"]({ date: at(member.joinedAt) })}
            </span>
            <span className="text-body tabular-nums">
              {m["standings.points"]({ count: memberPoints.get(member.userId) ?? 0 })}
            </span>
            {onPick !== undefined && member.role !== "captain" && (
              <MemberMenu member={member} onPick={(kind) => onPick(kind, member)} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function FormerMembers({ formerMembers }: { formerMembers: TeamPoints["formerMembers"] }) {
  if (formerMembers.length === 0) return null;
  return (
    <section aria-labelledby="team-former" className="flex flex-col gap-2">
      <h2 id="team-former" className="text-title font-semibold">
        {m["teams.formerMembers"]()}
      </h2>
      <ul className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
        {formerMembers.map((former) => (
          <li key={former.userId} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
            <UserIdentity user={former.user} />
            <span className="ml-auto text-body tabular-nums">
              {m["standings.points"]({ count: former.total })}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Picking an item only records it: the page opens the confirmation, outside
// the menu, so the two popups never hold focus at once.
function MemberMenu({
  member,
  onPick,
}: {
  member: RosterMember;
  onPick: (kind: "transfer" | "remove") => void;
}) {
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={m["teams.memberActions"]({ name: userName(member.user) })}
        className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
      >
        <Ellipsis aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="end" className="z-50">
          <Menu.Popup className="min-w-44 rounded-sm bg-popover p-1 text-popover-foreground shadow-elevation ring-1 ring-foreground/10">
            <Menu.Item className={menuItem} onClick={() => onPick("transfer")}>
              {m["teams.transfer"]()}
            </Menu.Item>
            <Menu.Item className={menuItem} onClick={() => onPick("remove")}>
              {m["teams.remove"]()}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function TeamConfirm({
  team,
  confirming,
  onClose,
}: {
  team: Team;
  confirming: Confirming | null;
  onClose: () => void;
}) {
  const leave = useMutation(api.teams.leave);
  const softDelete = useMutation(api.teams.softDelete);
  const transferCaptaincy = useMutation(api.teams.transferCaptaincy);
  const removeMember = useMutation(api.teams.removeMember);
  const { teamId } = team;

  const props = (() => {
    switch (confirming?.kind) {
      case undefined:
        return { title: "", body: "", confirmLabel: "", onConfirm: async () => {} };
      case "leave":
        return {
          title: m["teams.leaveTitle"]({ name: team.name }),
          body: m["teams.leaveBody"](),
          confirmLabel: m["teams.leave"](),
          onConfirm: () => leave({ teamId }),
        };
      case "disband":
        return {
          title: m["teams.disbandTitle"]({ name: team.name }),
          body: m["teams.disbandBody"](),
          confirmLabel: m["teams.disband"](),
          onConfirm: () => leave({ teamId }),
        };
      case "softDelete":
        return {
          title: m["teams.softDeleteTitle"]({ name: team.name }),
          body: m["teams.softDeleteBody"](),
          confirmLabel: m["teams.softDelete"](),
          onConfirm: () => softDelete({ teamId }),
        };
      case "transfer": {
        const { userId, user } = confirming.member;
        return {
          title: m["teams.transferTitle"]({ name: userName(user) }),
          body: m["teams.transferBody"](),
          confirmLabel: m["teams.transfer"](),
          onConfirm: () => transferCaptaincy({ teamId, userId }),
        };
      }
      case "remove": {
        const { userId, user } = confirming.member;
        return {
          title: m["teams.removeTitle"]({ name: userName(user) }),
          body: m["teams.removeBody"](),
          confirmLabel: m["teams.remove"](),
          onConfirm: () => removeMember({ teamId, userId }),
        };
      }
    }
  })();

  return <ConfirmDialog open={confirming !== null} onClose={onClose} {...props} />;
}

function EditTeamDialog({
  team,
  open,
  onClose,
}: {
  team: Team;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <FormDialog open={open} onOpenChange={(next) => !next && onClose()} title={m["teams.edit"]()}>
      <EditTeamForm team={team} onSaved={onClose} />
    </FormDialog>
  );
}

// Mounted only while the dialog is open, so it starts from the Team as it is.
// The name is checked as on Create Team; a taken one is a toast, and the
// dialog stays open to fix it.
function EditTeamForm({ team, onSaved }: { team: Team; onSaved: () => void }) {
  const update = useMutation(api.teams.update);
  const [name, setName] = useState(team.name);
  const [joinPolicy, setJoinPolicy] = useState<JoinPolicy>(team.joinPolicy);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const id = useId();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const refused = teamNameIssue(name);
    setError(refused);
    if (refused !== null) return;

    setPending(true);
    update({ teamId: team.teamId, name: name.trim(), joinPolicy })
      .then(onSaved)
      .catch(toastRefusal)
      .finally(() => setPending(false));
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <TeamFields
        id={id}
        name={name}
        onNameChange={setName}
        joinPolicy={joinPolicy}
        onJoinPolicyChange={setJoinPolicy}
      />
      {error !== null && (
        <p role="alert" className="text-body text-destructive">
          {error}
        </p>
      )}
      <DialogActions submit={m["teams.save"]()} disabled={pending} />
    </form>
  );
}
