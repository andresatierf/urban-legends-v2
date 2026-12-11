import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { ListRow, RowList, RowSection, rowTitleLink } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { EmptyState, LoadingView } from "~/components/states";
import { RowAction } from "~/components/teams/JoinActions";
import { buttonVariants } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";

export const Route = createFileRoute("/c/$competitionId/teams/")({
  component: TeamsList,
});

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
      <PageHeader title={m["section.teams"]()} action={create} />
      {data === undefined ? (
        <LoadingView />
      ) : (
        <>
          {data.teams.length === 0 ? (
            <EmptyState sentence={m["teams.none"]()} />
          ) : (
            <RowList>
              {data.teams.map((team) => (
                <ListRow
                  key={team.teamId}
                  title={
                    <Link
                      to="/c/$competitionId/teams/$teamId"
                      params={{ competitionId, teamId: team.teamId }}
                      className={rowTitleLink}
                    >
                      {team.name}
                    </Link>
                  }
                  meta={
                    <>
                      <UserIdentity user={team.captain} />
                      <span className="tabular-nums">
                        {m["teams.memberCount"]({ count: team.memberCount, max: team.max })}
                      </span>
                      <span>{m[`teams.joinPolicy.${team.joinPolicy}`]()}</span>
                    </>
                  }
                  actions={joining ? <RowAction team={team} /> : undefined}
                />
              ))}
            </RowList>
          )}
          {data.deleted !== undefined && data.deleted.length > 0 && (
            <RowSection title={m["teams.deletedGroup"]()}>
              <RowList>
                {data.deleted.map((team) => (
                  <ListRow
                    key={team.teamId}
                    title={
                      <Link
                        to="/c/$competitionId/teams/$teamId"
                        params={{ competitionId, teamId: team.teamId }}
                        className={rowTitleLink}
                      >
                        {team.name}
                      </Link>
                    }
                  />
                ))}
              </RowList>
            </RowSection>
          )}
        </>
      )}
    </div>
  );
}
