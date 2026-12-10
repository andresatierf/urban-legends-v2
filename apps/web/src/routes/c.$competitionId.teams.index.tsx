import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { EmptyState, LoadingView } from "~/components/states";
import { RowAction } from "~/components/teams/JoinActions";
import { buttonVariants } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";

export const Route = createFileRoute("/c/$competitionId/teams/")({
  component: TeamsList,
});

const sectionHeading = "font-heading text-lg font-semibold";
const list = "flex flex-col divide-y rounded-lg ring-1 ring-foreground/10";
const nameLink = "truncate font-medium text-primary underline-offset-4 hover:underline";

// The live Teams in name order, and for the Competition's managers the deleted
// ones after them. A Spectator in registration may create one: signed out is a
// Spectator too, and teams/new sends them through sign-in first. A signed-in
// Spectator also gets each row's join action, which only they have a relation for.
function TeamsList() {
  const { competition, membership } = useCompetitionScope();
  const data = useQuery(api.teams.listForViewer, { competitionId: competition._id });
  const competitionId = competition._id;
  const joining = membership === "spectator" && competition.status === "registration";

  const create = joining && (
    <Link to="/c/$competitionId/teams/new" params={{ competitionId }} className={buttonVariants()}>
      {m["teams.create"]()}
    </Link>
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {m["section.teams"]()}
        </h1>
        {create}
      </div>
      {data === undefined ? (
        <LoadingView />
      ) : (
        <>
          {data.teams.length === 0 ? (
            <EmptyState title={m["teams.emptyTitle"]()} body={m["teams.emptyBody"]()} />
          ) : (
            <ul className={list}>
              {data.teams.map((team) => (
                <li
                  key={team.teamId}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3"
                >
                  <Link
                    to="/c/$competitionId/teams/$teamId"
                    params={{ competitionId, teamId: team.teamId }}
                    className={`${nameLink} min-w-0 flex-1`}
                  >
                    {team.name}
                  </Link>
                  <UserIdentity user={team.captain} />
                  <span className="text-sm text-muted-foreground">
                    {m["teams.memberCount"]({ count: team.memberCount, max: team.max })}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {m[`teams.joinPolicy.${team.joinPolicy}`]()}
                  </span>
                  {joining && <RowAction team={team} />}
                </li>
              ))}
            </ul>
          )}
          {data.deleted !== undefined && data.deleted.length > 0 && (
            <section aria-labelledby="teams-deleted" className="flex flex-col gap-2">
              <h2 id="teams-deleted" className={sectionHeading}>
                {m["teams.deletedGroup"]()}
              </h2>
              <ul className={list}>
                {data.deleted.map((team) => (
                  <li key={team.teamId} className="px-4 py-3">
                    <Link
                      to="/c/$competitionId/teams/$teamId"
                      params={{ competitionId, teamId: team.teamId }}
                      className={nameLink}
                    >
                      {team.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
