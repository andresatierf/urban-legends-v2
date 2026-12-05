import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { refusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useId } from "react";
import { RecordCompletion } from "~/components/missions/RecordCompletion";
import { ClaimStatusBadge, MissionWindow } from "~/components/missions/PlayerMissionParts";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { Badge } from "~/components/ui/badge";
import { Button, buttonVariants } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatRelative } from "~/lib/datetime";

// Public, as the list is: a draft, or a Mission of another Competition, is not-found.
export const Route = createFileRoute("/c/$competitionId/missions/$missionId")({
  component: MissionPage,
  errorComponent: (props) => (refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />),
});

type Mission = FunctionReturnType<typeof api.missions.get>;
type Team = NonNullable<Mission["team"]>;

const sectionHeading = "font-heading text-lg font-semibold";

function MissionPage() {
  const { missionId } = Route.useParams();
  const { competition } = useCompetitionScope();
  const mission = useQuery(api.missions.get, { missionId: missionId as Id<"missions"> });

  if (mission === undefined) return <LoadingView />;
  // Ids never cross Competitions: another one's Mission is not this one's.
  if (mission.competitionId !== competition._id) return <NotFound />;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{mission.title}</h1>
          {mission.status !== "open" && <Badge variant="outline">{m[`missions.status.${mission.status}`]()}</Badge>}
        </div>
        <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
          <span>{m["missions.points"]({ count: mission.points })}</span>
          <MissionWindow startsAt={mission.startsAt} endsAt={mission.endsAt} timeZone={mission.timezone} />
          <span>{m["competition.timesIn"]({ timezone: mission.timezone })}</span>
        </p>
        <p className="text-sm text-muted-foreground">{m["missions.teamsCompleted"]({ count: mission.teamsCompleted })}</p>
      </header>

      {mission.canRecord && <RecordCompletion mission={mission} />}

      <section aria-labelledby="mission-criterion" className="flex flex-col gap-2">
        <h2 id="mission-criterion" className={sectionHeading}>
          {m["missions.criterion"]()}
        </h2>
        <p className="whitespace-pre-line">{mission.description}</p>
      </section>

      {mission.team !== undefined && <TeamClaims mission={mission} team={mission.team} />}
    </div>
  );
}

// The viewer's Team: Claim (or why not), the completions left, and its claims.
function TeamClaims({ mission, team }: { mission: Mission; team: Team }) {
  const reasonId = useId();
  const limit = mission.maxCompletionsPerTeam;
  const approved = team.claims.filter((claim) => claim.status === "approved").length;
  const params = { competitionId: mission.competitionId, missionId: mission.missionId };

  return (
    <section aria-labelledby="mission-team" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {mission.canClaim ? (
          <Link to="/c/$competitionId/missions/$missionId/claims/new" params={params} className={buttonVariants({ size: "lg" })}>
            {m["missions.claim"]()}
          </Link>
        ) : (
          <>
            <Button size="lg" disabled aria-describedby={reasonId}>
              {m["missions.claim"]()}
            </Button>
            {mission.claimBlockedBy !== undefined && (
              <p id={reasonId} className="text-sm text-muted-foreground">
                {m[`missions.blocked.${mission.claimBlockedBy}`]()}
              </p>
            )}
          </>
        )}
      </div>
      <p className="text-sm">
        {limit === null
          ? m["missions.unlimited"]()
          : m["missions.completionsLeft"]({ left: Math.max(limit - approved, 0), limit })}
      </p>

      <h2 id="mission-team" className={sectionHeading}>
        {m["missions.yourClaims"]()}
      </h2>
      {team.claims.length === 0 ? (
        <p className="text-sm text-muted-foreground">{m["missions.noClaims"]()}</p>
      ) : (
        <ul aria-label={m["missions.yourClaims"]()} className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
          {team.claims.map((claim) => (
            <li key={claim.claimId}>
              <Link
                to="/c/$competitionId/missions/$missionId/claims/$claimId"
                params={{ ...params, claimId: claim.claimId }}
                className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-muted"
              >
                <ClaimStatusBadge status={claim.status} />
                <span className="text-sm text-muted-foreground">
                  {m["claim.claimedAt"]({ date: formatRelative(claim.createdAt, Date.now()) })}
                </span>
                {claim.initiator === "reviewer" && (
                  <span className="text-sm text-muted-foreground">{m["claim.recordedByReviewer"]()}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
