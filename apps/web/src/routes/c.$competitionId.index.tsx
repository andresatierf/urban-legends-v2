import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { can, nextLifecycleStep } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { type ReactNode, useId } from "react";
import { PageHeader } from "~/components/PageHeader";
import { PointsOverTime } from "~/components/standings/PointsOverTime";
import { CancelRequest, InviteAnswer } from "~/components/teams/JoinActions";
import { buttonVariants } from "~/components/ui/button";
import { type CompetitionScope, useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";

export const Route = createFileRoute("/c/$competitionId/")({
  component: Overview,
});

// The scoring-relevant instants render in the Competition's zone, which is named
// beside them (docs/layouts/web.md section 7). Once play has started everyone
// who can see the Standings gets the Points over time chart. Its managers and
// Admin get the next lifecycle step until it has ended.
function Overview() {
  const scope = useCompetitionScope();
  const { competition, grants, membership, teamId } = scope;
  const at = (ms: number) => formatInstant(ms, competition.timezone);
  const next = can(grants, "manageCompetition") ? nextLifecycleStep(competition.status) : null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <PageHeader
        title={competition.name}
        badge={<Badge {...statusBadge("competition", competition.status)} />}
        meta={competition.description}
      />
      <div className="flex flex-col gap-1 text-body">
        <p>
          {m["overview.registrationDates"]({
            from: at(competition.registrationOpensAt),
            to: at(competition.registrationClosesAt),
          })}
        </p>
        <p>
          {m["overview.playDates"]({ from: at(competition.startsAt), to: at(competition.endsAt) })}
        </p>
        <p className="text-muted-foreground">
          {m["overview.timezone"]({ zone: competition.timezone })}
        </p>
      </div>
      <Membership scope={scope} />
      {(competition.status === "active" || competition.status === "ended") && (
        <Section title={m["standings.history.title"]()}>
          <PointsOverTime
            competitionId={competition._id}
            timeZone={competition.timezone}
            myTeamId={membership === "spectator" ? undefined : teamId}
          />
        </Section>
      )}
      {next !== null && next !== "draft" && (
        <Section title={m["overview.nextStep"]()}>
          <p className="text-body text-muted-foreground">{m[`overview.nextStepBody.${next}`]()}</p>
          <div>
            <Link
              to="/c/$competitionId/manage"
              params={{ competitionId: competition._id }}
              className={buttonVariants({ variant: "outline" })}
            >
              {m["overview.nextStepLink"]()}
            </Link>
          </div>
        </Section>
      )}
    </div>
  );
}

// The caller's own Team, or for a Spectator the way into one while registration
// is open and a read-only line after it. Accepting an invite makes the live
// scope a Player's, which swaps in the Team's section with no navigation. A draft has no Teams to show.
function Membership({ scope: { competition, membership, teamId } }: { scope: CompetitionScope }) {
  const competitionId = competition._id;
  if (membership !== "spectator" && teamId !== undefined) {
    return (
      <TeamSection
        competitionId={competitionId}
        teamId={teamId}
        captain={membership === "captain"}
      />
    );
  }
  if (competition.status === "registration") return <CreateOrJoin competitionId={competitionId} />;
  if (competition.status === "draft") return null;
  return <p className="text-body text-muted-foreground">{m["overview.spectatorReadOnly"]()}</p>;
}

// The way into a Team, with what is already on its way: the invites waiting on
// the caller and the requests they sent, each list only when it has rows.
function CreateOrJoin({ competitionId }: { competitionId: Id<"competitions"> }) {
  const data = useQuery(api.teams.listForViewer, { competitionId });
  const teams = data?.teams ?? [];
  const invited = teams.flatMap((team) =>
    team.relation?.kind === "invited" ? [{ ...team, relation: team.relation }] : [],
  );
  const requested = teams.flatMap((team) =>
    team.relation?.kind === "requested" ? [{ ...team, relation: team.relation }] : [],
  );
  const teamLink = (team: { teamId: string; name: string }) => (
    <Link
      to="/c/$competitionId/teams/$teamId"
      params={{ competitionId, teamId: team.teamId }}
      className="truncate font-semibold text-primary underline-offset-4 hover:underline"
    >
      {team.name}
    </Link>
  );

  return (
    <Section title={m["overview.joinTitle"]()}>
      <p className="text-body text-muted-foreground">{m["overview.joinBody"]()}</p>
      {invited.length > 0 && (
        <PendingList title={m["overview.invitesTitle"]()}>
          {invited.map((team) => (
            <li key={team.teamId} className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                {teamLink(team)}
                {team.relation.message !== undefined && (
                  <p className="text-body text-muted-foreground">{team.relation.message}</p>
                )}
              </div>
              <InviteAnswer joinRequestId={team.relation.joinRequestId} />
            </li>
          ))}
        </PendingList>
      )}
      {requested.length > 0 && (
        <PendingList title={m["overview.requestsTitle"]()}>
          {requested.map((team) => (
            <li
              key={team.teamId}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
            >
              {teamLink(team)}
              <CancelRequest joinRequestId={team.relation.joinRequestId} />
            </li>
          ))}
        </PendingList>
      )}
      <div className="flex flex-wrap gap-2">
        <Link
          to="/c/$competitionId/teams/new"
          params={{ competitionId }}
          className={buttonVariants()}
        >
          {m["teams.create"]()}
        </Link>
        <Link
          to="/c/$competitionId/teams"
          params={{ competitionId }}
          className={buttonVariants({ variant: "outline" })}
        >
          {m["teams.browse"]()}
        </Link>
      </div>
    </Section>
  );
}

function PendingList({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <h3 id={headingId} className="text-body font-semibold">
        {title}
      </h3>
      <ul className="flex flex-col gap-3">{children}</ul>
    </section>
  );
}

function TeamSection({
  competitionId,
  teamId,
  captain,
}: {
  competitionId: string;
  teamId: string;
  captain: boolean;
}) {
  const team = useQuery(api.teams.get, { teamId: teamId as Id<"teams"> });
  const points = useQuery(api.standings.forTeam, { teamId: teamId as Id<"teams"> });
  if (team === undefined || points === undefined)
    return <output className="text-body text-muted-foreground">{m["common.loading"]()}</output>;
  return (
    <Section title={team.name}>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-body text-muted-foreground">
        <span className="tabular-nums">
          {m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}
        </span>
        <span>{captain ? m["teams.role.captain"]() : m["teams.role.member"]()}</span>
        {points.rank !== undefined && (
          <span className="tabular-nums">{m["standings.rank"]({ rank: points.rank })}</span>
        )}
        <span className="tabular-nums">{m["standings.points"]({ count: points.total })}</span>
      </p>
      <div>
        <Link
          to="/c/$competitionId/teams/$teamId"
          params={{ competitionId, teamId }}
          className={buttonVariants({ variant: "outline" })}
        >
          {m["overview.teamCardLink"]()}
        </Link>
      </div>
    </Section>
  );
}

// docs/design/components.md#overlays: Card is deleted, so the Overview is
// headed sections, an h2 and whitespace, like every other page.
function Section({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="text-title font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}
