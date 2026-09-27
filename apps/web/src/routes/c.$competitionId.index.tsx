import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { can, nextLifecycleStep } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { StatusBadge } from "~/components/StatusBadge";
import { buttonVariants } from "~/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { type CompetitionScope, useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";

export const Route = createFileRoute("/c/$competitionId/")({
  component: Overview,
});

// The scoring-relevant instants render in the Competition's zone, which is named
// beside them (docs/layouts/web.md section 7). Its managers and Admin get the
// next lifecycle step until it has ended.
function Overview() {
  const scope = useCompetitionScope();
  const { competition, grants } = scope;
  const at = (ms: number) => formatInstant(ms, competition.timezone);
  const next = can(grants, "manageCompetition") ? nextLifecycleStep(competition.status) : null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{competition.name}</h1>
          <StatusBadge status={competition.status} />
        </div>
        <p className="text-muted-foreground">{competition.description}</p>
      </header>
      <dl className="flex flex-col gap-1 text-sm">
        <dd>
          {m["overview.registrationDates"]({
            from: at(competition.registrationOpensAt),
            to: at(competition.registrationClosesAt),
          })}
        </dd>
        <dd>{m["overview.playDates"]({ from: at(competition.startsAt), to: at(competition.endsAt) })}</dd>
        <dd className="text-muted-foreground">{m["overview.timezone"]({ zone: competition.timezone })}</dd>
      </dl>
      <MembershipCard scope={scope} />
      {next !== null && next !== "draft" && (
        <Card>
          <CardHeader>
            <CardTitle>{m["overview.nextStep"]()}</CardTitle>
            <CardDescription>{m[`overview.nextStepBody.${next}`]()}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Link
              to="/c/$competitionId/manage"
              params={{ competitionId: competition._id }}
              className={buttonVariants({ variant: "outline" })}
            >
              {m["overview.nextStepLink"]()}
            </Link>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}

// The caller's own Team, or for a Spectator the way into one while registration
// is open and a read-only line after it. A draft has no Teams to show.
function MembershipCard({ scope: { competition, membership, teamId } }: { scope: CompetitionScope }) {
  const competitionId = competition._id;
  if (membership !== "spectator" && teamId !== undefined) {
    return <TeamCard competitionId={competitionId} teamId={teamId} captain={membership === "captain"} />;
  }
  if (competition.status === "registration") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{m["overview.joinTitle"]()}</CardTitle>
          <CardDescription>{m["overview.joinBody"]()}</CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-wrap gap-2">
          <Link to="/c/$competitionId/teams/new" params={{ competitionId }} className={buttonVariants()}>
            {m["teams.create"]()}
          </Link>
          <Link
            to="/c/$competitionId/teams"
            params={{ competitionId }}
            className={buttonVariants({ variant: "outline" })}
          >
            {m["teams.browse"]()}
          </Link>
        </CardFooter>
      </Card>
    );
  }
  if (competition.status === "draft") return null;
  return <p className="text-sm text-muted-foreground">{m["overview.spectatorReadOnly"]()}</p>;
}

function TeamCard({ competitionId, teamId, captain }: { competitionId: string; teamId: string; captain: boolean }) {
  const team = useQuery(api.teams.get, { teamId: teamId as Id<"teams"> });
  return (
    <Card>
      {team === undefined ? (
        <CardHeader>
          <p role="status" className="text-sm text-muted-foreground">
            {m["common.loading"]()}
          </p>
        </CardHeader>
      ) : (
        <>
          <CardHeader>
            <CardTitle>{team.name}</CardTitle>
            <CardDescription className="flex gap-4">
              <span>{m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}</span>
              <span>{captain ? m["teams.role.captain"]() : m["teams.role.member"]()}</span>
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Link
              to="/c/$competitionId/teams/$teamId"
              params={{ competitionId, teamId }}
              className={buttonVariants({ variant: "outline" })}
            >
              {m["overview.teamCardLink"]()}
            </Link>
          </CardFooter>
        </>
      )}
    </Card>
  );
}
