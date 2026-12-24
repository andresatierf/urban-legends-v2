import { Menu } from "@base-ui/react/menu";
import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { can } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Ellipsis } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { BackArrow, DetailPage, Facts, Section } from "~/components/DetailParts";
import { ListRow, RowList } from "~/components/ListRow";
import { TextLink } from "~/components/ui/text-link";
import { Tooltip } from "~/components/ui/tooltip";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { type JoinPolicy, TeamFields, teamNameIssue } from "~/components/TeamFields";
import { Button, buttonVariants } from "~/components/ui/button";
import { Dialog, DialogActions } from "~/components/ui/dialog";
import { MenuItem, MenuPopup } from "~/components/ui/menu";
import { UserIdentity, userName } from "~/components/UserIdentity";
import { useMutation } from "~/lib/calls";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { useFieldRefusal } from "~/lib/invalidFocus";
import { refusalCode, useWrite } from "~/lib/refusal";
import { teamActions } from "~/lib/teamActions";
import { InlineAlert } from "~/components/ui/inline-alert";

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

// One Team and its live roster, Captain first, with its rank and total from the
// Standings aggregate: each member's points, the Users who left with points
// still on it, and its Team-level awards. Only the Competition's managers get a
// deleted Team back, so the flag is theirs alone, and it has no rank. Its Captain also gets
// the way to its requests and invites while the Team is live. Every write lands
// in the live queries, so the page never navigates: a member who leaves stays
// on it as the public view, and a Team gone for the viewer becomes not-found.
// Laid out per docs/design/screens.md#detail-pages-one-column.
function TeamPage() {
  const { competitionId, teamId } = Route.useParams();
  const scope = useCompetitionScope();
  const { competition } = scope;
  const team = useQuery(api.teams.get, { teamId: teamId as Id<"teams"> });
  const points = useQuery(api.standings.forTeam, { teamId: teamId as Id<"teams"> });
  const [confirming, setConfirming] = useState<Confirming | null>(null);
  const [editing, setEditing] = useState(false);
  const back = (
    <TextLink to="/c/$competitionId/teams" params={{ competitionId }} className="self-start">
      <BackArrow />
      {m["section.teams"]()}
    </TextLink>
  );

  if (team === undefined || points === undefined) {
    return (
      <DetailPage back={back} header={{ title: m["shell.team"]() }}>
        <LoadingView />
      </DetailPage>
    );
  }
  // Ids never cross Competitions: another one's Team is not this one's.
  if (team.competitionId !== competition._id) return <NotFound />;
  const at = (ms: number) => formatInstant(ms, competition.timezone);
  const actions = teamActions(
    { status: competition.status, ...scope, ownTeamId: scope.teamId },
    team,
  );

  return (
    <DetailPage
      back={back}
      header={teamHeader(team, {
        competitionId,
        teamId,
        captain: can(scope.grants, "captainTeam", { teamId }),
      })}
      controls={
        <>
          {team.deletedAt !== undefined && (
            <p className="text-body text-muted-foreground">
              {m["teams.deletedOn"]({ date: at(team.deletedAt) })}
            </p>
          )}
          {actions.needed > 0 && (
            <p className="text-body text-muted-foreground">
              {m["teams.belowMinimum"]({ min: team.teamSize.min, needed: actions.needed })}
            </p>
          )}
          <TeamActionBar
            actions={actions}
            onEdit={() => setEditing(true)}
            onConfirm={setConfirming}
          />
        </>
      }
    >
      <Section title={m["detail.details"]()}>
        <Facts
          facts={[
            points.rank !== undefined && [
              m["detail.rank"](),
              m["standings.rank"]({ rank: points.rank }),
            ],
            [m["detail.points"](), <PointsSum key="total" points={points} />],
          ]}
        />
        <TextLink
          to="/c/$competitionId/teams/$teamId/entries"
          params={{ competitionId, teamId }}
          className="self-start"
        >
          {m["teams.ledgerLink"]()}
        </TextLink>
      </Section>
      <Roster
        team={team}
        points={points}
        at={at}
        onPick={actions.edit ? (kind, member) => setConfirming({ kind, member }) : undefined}
      />
      <FormerMembers formerMembers={points.formerMembers} />
      <TeamConfirm team={team} confirming={confirming} onClose={() => setConfirming(null)} />
      <EditTeamDialog team={team} open={editing} onClose={() => setEditing(false)} />
    </DetailPage>
  );
}

// The Team's total and the sum that makes it, in tabular figures: what its members (former
// ones included) earned plus its Team awards.
function PointsSum({ points }: { points: TeamPoints }) {
  return (
    <span className="flex flex-col tabular-nums">
      <span>{m["standings.points"]({ count: points.total })}</span>
      <span className="text-caption text-muted-foreground">
        {m["teams.pointsSum"]({
          members: count(points.total - points.teamAwards),
          awards: count(points.teamAwards),
          total: count(points.total),
        })}
      </span>
    </span>
  );
}

const count = (n: number) => new Intl.NumberFormat(getLocale()).format(n);

// The name, its deleted flag, its size and policy, and the Captain's way to
// requests as the header's one action.
function teamHeader(
  team: Team,
  { competitionId, teamId, captain }: { competitionId: string; teamId: string; captain: boolean },
) {
  const deleted = team.deletedAt !== undefined;
  return {
    title: team.name,
    badge: deleted && (
      <span className="text-caption text-muted-foreground">{m["teams.deletedGroup"]()}</span>
    ),
    meta: (
      <>
        <span>{m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}</span>
        {" · "}
        <span>{m[`teams.joinPolicy.${team.joinPolicy}`]()}</span>
      </>
    ),
    action: !deleted && captain && (
      <Link
        to="/c/$competitionId/teams/$teamId/requests"
        params={{ competitionId, teamId }}
        className={buttonVariants({ variant: "secondary" })}
      >
        {m["teams.requests"]()}
      </Link>
    ),
  };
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
        <Button variant="secondary" onClick={onEdit}>
          {m["teams.edit"]()}
        </Button>
      )}
      {leave === "transferFirst" && (
        <>
          <Button
            variant="destructive-outline"
            disabled
            focusableWhenDisabled
            aria-describedby={hintId}
          >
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
        <Button variant="destructive-outline" onClick={() => onConfirm({ kind: "leave" })}>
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
    <Section title={m["teams.roster"]()}>
      <RowList label={m["teams.roster"]()}>
        {team.roster.map((member) => (
          <ListRow
            key={member.userId}
            title={<UserIdentity user={member.user} />}
            meta={
              <>
                {member.role === "captain" && <span>{m["teams.role.captain"]()}</span>}
                <span>{m["teams.joinedOn"]({ date: at(member.joinedAt) })}</span>
              </>
            }
            actions={
              <span className="text-body tabular-nums">
                {m["standings.points"]({ count: memberPoints.get(member.userId) ?? 0 })}
              </span>
            }
            menu={
              onPick !== undefined &&
              member.role !== "captain" && (
                <MemberMenu member={member} onPick={(kind) => onPick(kind, member)} />
              )
            }
          />
        ))}
      </RowList>
    </Section>
  );
}

function FormerMembers({ formerMembers }: { formerMembers: TeamPoints["formerMembers"] }) {
  if (formerMembers.length === 0) return null;
  return (
    <Section title={m["teams.formerMembers"]()}>
      <RowList label={m["teams.formerMembers"]()}>
        {formerMembers.map((former) => (
          <ListRow
            key={former.userId}
            title={<UserIdentity user={former.user} />}
            actions={
              <span className="text-body tabular-nums">
                {m["standings.points"]({ count: former.total })}
              </span>
            }
          />
        ))}
      </RowList>
    </Section>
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
  const label = m["teams.memberActions"]({ name: userName(member.user) });
  return (
    <Menu.Root>
      <Tooltip label={label}>
        <Menu.Trigger
          aria-label={label}
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <Ellipsis aria-hidden="true" />
        </Menu.Trigger>
      </Tooltip>
      <MenuPopup align="end">
        <MenuItem onClick={() => onPick("transfer")}>{m["teams.transfer"]()}</MenuItem>
        <MenuItem destructive onClick={() => onPick("remove")}>
          {m["teams.remove"]()}
        </MenuItem>
      </MenuPopup>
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

  return (
    <ConfirmDialog
      open={confirming !== null}
      onClose={onClose}
      destructive={confirming?.kind !== "transfer"}
      {...props}
    />
  );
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
    <Dialog open={open} onOpenChange={(next) => !next && onClose()} title={m["teams.edit"]()}>
      <EditTeamForm team={team} onSaved={onClose} />
    </Dialog>
  );
}

// Mounted only while the dialog is open, so it starts from the Team as it is.
// The name is checked as on Create Team; a taken one is an alert above the
// actions, and the dialog stays open to fix it.
function EditTeamForm({ team, onSaved }: { team: Team; onSaved: () => void }) {
  const update = useMutation(api.teams.update);
  const [name, setName] = useState(team.name);
  const [joinPolicy, setJoinPolicy] = useState<JoinPolicy>(team.joinPolicy);
  const { pending, refused, run } = useWrite();
  const { formRef, error, refuse } = useFieldRefusal();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (refuse(teamNameIssue(name))) return;
    run(() => update({ teamId: team.teamId, name: name.trim(), joinPolicy }), { done: onSaved });
  };

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-4">
      <TeamFields
        name={name}
        onNameChange={setName}
        nameError={error}
        joinPolicy={joinPolicy}
        onJoinPolicyChange={setJoinPolicy}
      />
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      <DialogActions submit={m["teams.save"]()} pending={pending} />
    </form>
  );
}
