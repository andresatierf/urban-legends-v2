import { Dialog } from "@base-ui/react/dialog";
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
import { Badge } from "~/components/ui/badge";
import { Button, buttonVariants } from "~/components/ui/button";
import { UserIdentity, userName } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { refusalCode, toastRefusal } from "~/lib/refusal";

export const Route = createFileRoute("/c/$competitionId/teams/$teamId")({
  component: TeamPage,
  // teams.get and standings.forTeam refuse a Team the caller may not see, a
  // deleted one included, and useQuery rethrows it here. Caught at this route, it stays inside the shell
  // rather than replacing the Competition's layout.
  errorComponent: (props) => (refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />),
});

type Team = FunctionReturnType<typeof api.teams.get>;
type RosterMember = Team["roster"][number];
type Confirming = { kind: "leave" | "disband" | "softDelete" } | { kind: "transfer" | "remove"; member: RosterMember };

const menuItem =
  "flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground";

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
  const { competition, grants, membership } = scope;
  const team = useQuery(api.teams.get, { teamId: teamId as Id<"teams"> });
  const points = useQuery(api.standings.forTeam, { teamId: teamId as Id<"teams"> });
  const [confirming, setConfirming] = useState<Confirming | null>(null);
  const [editing, setEditing] = useState(false);
  const hintId = useId();

  if (team === undefined || points === undefined) return <LoadingView />;
  // Ids never cross Competitions: another one's Team is not this one's.
  if (team.competitionId !== competition._id) return <NotFound />;
  const at = (ms: number) => formatInstant(ms, competition.timezone);
  const memberPoints = new Map(points.members.map((member) => [member.userId, member.total]));

  // An ended Competition or a deleted Team changes no more.
  const actionable = competition.status !== "ended" && team.deletedAt === undefined;
  const isOwn = scope.teamId === team.teamId;
  const leaves = actionable && isOwn;
  // A Captain with others on the Team hands over first; alone, leaving disbands it.
  const leaveAs = membership !== "captain" ? "leave" : team.memberCount > 1 ? "transferFirst" : "disband";
  const captains = actionable && can(grants, "captainTeam", { teamId: team.teamId });
  const manages = actionable && can(grants, "manageCompetition");
  const needed = team.teamSize.min - team.memberCount;
  const belowMinimum =
    isOwn && (competition.status === "registration" || competition.status === "active") && needed > 0;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{team.name}</h1>
          {team.deletedAt !== undefined && <Badge variant="destructive">{m["teams.deletedGroup"]()}</Badge>}
          {team.deletedAt === undefined && can(grants, "captainTeam", { teamId }) && (
            <Link
              to="/c/$competitionId/teams/$teamId/requests"
              params={{ competitionId, teamId }}
              className={`${buttonVariants({ variant: "outline" })} ml-auto`}
            >
              {m["teams.requests"]()}
            </Link>
          )}
        </div>
        <p className="flex gap-4 text-sm text-muted-foreground">
          <span>{m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}</span>
          <span>{m[`teams.joinPolicy.${team.joinPolicy}`]()}</span>
        </p>
        <p className="flex gap-4 text-sm font-medium">
          {points.rank !== undefined && <span>{m["standings.rank"]({ rank: points.rank })}</span>}
          <span>{m["standings.points"]({ count: points.total })}</span>
        </p>
        {team.deletedAt !== undefined && (
          <p className="text-sm text-muted-foreground">{m["teams.deletedOn"]({ date: at(team.deletedAt) })}</p>
        )}
        {(captains || manages || leaves) && (
          <div className="flex flex-wrap items-center gap-2">
            {captains && (
              <Button variant="outline" onClick={() => setEditing(true)}>
                {m["teams.edit"]()}
              </Button>
            )}
            {leaves && leaveAs === "transferFirst" && (
              <>
                <Button variant="outline" disabled aria-describedby={hintId}>
                  {m["teams.leave"]()}
                </Button>
                <span id={hintId} className="text-sm text-muted-foreground">
                  {m["teams.transferFirst"]()}
                </span>
              </>
            )}
            {leaves && leaveAs === "disband" && (
              <Button variant="destructive" onClick={() => setConfirming({ kind: "disband" })}>
                {m["teams.disband"]()}
              </Button>
            )}
            {leaves && leaveAs === "leave" && (
              <Button variant="outline" onClick={() => setConfirming({ kind: "leave" })}>
                {m["teams.leave"]()}
              </Button>
            )}
            {manages && (
              <Button variant="destructive" onClick={() => setConfirming({ kind: "softDelete" })}>
                {m["teams.softDelete"]()}
              </Button>
            )}
          </div>
        )}
      </header>
      {belowMinimum && (
        <p className="rounded-lg bg-muted px-4 py-3 text-sm">
          {m["teams.belowMinimum"]({ min: team.teamSize.min, needed })}
        </p>
      )}
      <section aria-labelledby="team-roster" className="flex flex-col gap-2">
        <h2 id="team-roster" className="font-heading text-lg font-semibold">
          {m["teams.roster"]()}
        </h2>
        <ul className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
          {team.roster.map((member) => (
            <li key={member.userId} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
              <UserIdentity user={member.user} />
              {member.role === "captain" && <Badge variant="secondary">{m["teams.role.captain"]()}</Badge>}
              <span className="ml-auto text-sm text-muted-foreground">
                {m["teams.joinedOn"]({ date: at(member.joinedAt) })}
              </span>
              <span className="text-sm tabular-nums">
                {m["standings.points"]({ count: memberPoints.get(member.userId) ?? 0 })}
              </span>
              {captains && member.role !== "captain" && (
                <MemberMenu member={member} onPick={(kind) => setConfirming({ kind, member })} />
              )}
            </li>
          ))}
        </ul>
      </section>
      {points.formerMembers.length > 0 && (
        <section aria-labelledby="team-former" className="flex flex-col gap-2">
          <h2 id="team-former" className="font-heading text-lg font-semibold">
            {m["teams.formerMembers"]()}
          </h2>
          <ul className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
            {points.formerMembers.map((former) => (
              <li key={former.userId} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                <UserIdentity user={former.user} />
                <span className="ml-auto text-sm tabular-nums">{m["standings.points"]({ count: former.total })}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="flex gap-4 text-sm">
        <span className="text-muted-foreground">{m["teams.teamAwards"]()}</span>
        <span className="tabular-nums">{m["standings.points"]({ count: points.teamAwards })}</span>
      </p>
      <Link
        to="/c/$competitionId/teams/$teamId/entries"
        params={{ competitionId, teamId }}
        className="self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        {m["teams.ledgerLink"]()}
      </Link>
      <TeamConfirm team={team} confirming={confirming} onClose={() => setConfirming(null)} />
      <EditTeamDialog team={team} open={editing} onClose={() => setEditing(false)} />
    </div>
  );
}

// Picking an item only records it: the page opens the confirmation, outside
// the menu, so the two popups never hold focus at once.
function MemberMenu({ member, onPick }: { member: RosterMember; onPick: (kind: "transfer" | "remove") => void }) {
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
          <Menu.Popup className="min-w-44 rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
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

function EditTeamDialog({ team, open, onClose }: { team: Team; open: boolean; onClose: () => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-md max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-lg ring-1 ring-foreground/10 outline-none">
          <Dialog.Title className="font-heading text-lg font-semibold">{m["teams.edit"]()}</Dialog.Title>
          <EditTeamForm team={team} onSaved={onClose} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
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
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Dialog.Close type="button" className={buttonVariants({ variant: "outline" })}>
          {m["common.cancel"]()}
        </Dialog.Close>
        <Button type="submit" disabled={pending}>
          {m["teams.save"]()}
        </Button>
      </div>
    </form>
  );
}
