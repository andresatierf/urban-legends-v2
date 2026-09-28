import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { Badge } from "~/components/ui/badge";
import { buttonVariants } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { refusalCode } from "~/lib/refusal";

export const Route = createFileRoute("/c/$competitionId/teams/$teamId")({
  component: TeamPage,
  // teams.get refuses a Team the caller may not see, a deleted one included, and
  // useQuery rethrows it here. Caught at this route, it stays inside the shell
  // rather than replacing the Competition's layout.
  errorComponent: (props) => (refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />),
});

// One Team and its live roster, Captain first. Only the Competition's managers
// get a deleted Team back, so the flag is theirs alone. Its Captain also gets
// the way to its requests and invites while the Team is live.
function TeamPage() {
  const { competitionId, teamId } = Route.useParams();
  const { competition, grants } = useCompetitionScope();
  const team = useQuery(api.teams.get, { teamId: teamId as Id<"teams"> });

  if (team === undefined) return <LoadingView />;
  // Ids never cross Competitions: another one's Team is not this one's.
  if (team.competitionId !== competition._id) return <NotFound />;
  const at = (ms: number) => formatInstant(ms, competition.timezone);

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
        {team.deletedAt !== undefined && (
          <p className="text-sm text-muted-foreground">{m["teams.deletedOn"]({ date: at(team.deletedAt) })}</p>
        )}
      </header>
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
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
