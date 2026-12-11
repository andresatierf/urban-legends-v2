import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { claimBlockedText, refusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import type { FunctionReturnType } from "convex/server";
import { useId, useState } from "react";
import { BackArrow, DetailPage, Facts, Section } from "~/components/DetailParts";
import { ListRow, RowList, rowTitleLink } from "~/components/ListRow";
import { RecordCompletion } from "~/components/missions/RecordCompletion";
import { MissionWindow } from "~/components/missions/PlayerMissionParts";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { Badge } from "~/components/ui/badge";
import { Button, buttonVariants } from "~/components/ui/button";
import { TextLink } from "~/components/ui/text-link";
import { formatRelative } from "~/lib/datetime";
import { useScopedMission } from "~/lib/scopedMission";
import { statusBadge } from "~/lib/statusBadge";

// Public, as the list is: a draft, or a Mission of another Competition, is not-found.
export const Route = createFileRoute("/c/$competitionId/missions/$missionId")({
  component: MissionPage,
  errorComponent: (props) =>
    refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />,
});

type Mission = FunctionReturnType<typeof api.missions.get>;
type Team = NonNullable<Mission["team"]>;

// docs/design/screens.md#detail-pages-one-column: the back link, the
// PageHeader with Claim as its one action for a Player, Record completion for
// a Reviewer, then Details, the criterion and the viewer's Team's claims.
function MissionPage() {
  const { competitionId, missionId } = Route.useParams();
  const mission = useScopedMission(missionId);
  const reasonId = useId();
  const back = (
    <TextLink to="/c/$competitionId/missions" params={{ competitionId }} className="self-start">
      <BackArrow />
      {m["section.missions"]()}
    </TextLink>
  );

  if (mission === null) return <NotFound />;
  if (mission === undefined) {
    return (
      <DetailPage back={back} header={{ title: m["shell.mission"]() }}>
        <LoadingView />
      </DetailPage>
    );
  }

  return (
    <DetailPage
      back={back}
      header={{
        title: mission.title,
        badge: mission.status !== "open" && <Badge {...statusBadge("mission", mission.status)} />,
        meta: (
          <>
            <span>{m["mission.points"]({ count: mission.points })}</span> ·{" "}
            <MissionWindow
              startsAt={mission.startsAt}
              endsAt={mission.endsAt}
              timeZone={mission.timezone}
            />
          </>
        ),
        action: mission.team !== undefined && <ClaimAction mission={mission} reasonId={reasonId} />,
      }}
      controls={<MissionControls mission={mission} reasonId={reasonId} />}
    >
      <Section title={m["detail.details"]()}>
        <Facts
          facts={[
            [m["detail.timeZone"](), mission.timezone],
            [
              m["detail.completions"](),
              mission.maxCompletionsPerTeam === null
                ? m["mission.unlimited"]()
                : mission.maxCompletionsPerTeam,
            ],
            [
              m["detail.teamsCompleted"](),
              m["mission.teamsCompleted"]({ count: mission.teamsCompleted }),
            ],
          ]}
        />
      </Section>

      <Section title={m["mission.criterion"]()}>
        <p className="whitespace-pre-line">{mission.description}</p>
      </Section>

      {mission.team !== undefined && <TeamClaims mission={mission} team={mission.team} />}
    </DetailPage>
  );
}

// Under the header: why Claim is disabled, and Record completion for a Reviewer.
function MissionControls({ mission, reasonId }: { mission: Mission; reasonId: string }) {
  return (
    <>
      {mission.team !== undefined && mission.claimBlockedBy !== undefined && (
        <p id={reasonId} className="text-body text-muted-foreground">
          {claimBlockedText(mission.claimBlockedBy)}
        </p>
      )}
      {mission.canRecord && <RecordCompletion mission={mission} />}
    </>
  );
}

// Claim, or why not: disabled with its reason, which sits under the header.
function ClaimAction({ mission, reasonId }: { mission: Mission; reasonId: string }) {
  if (!mission.canClaim) {
    return (
      <Button disabled focusableWhenDisabled aria-describedby={reasonId}>
        {m["mission.claim"]()}
      </Button>
    );
  }
  return (
    <Link
      to="/c/$competitionId/missions/$missionId/claims/new"
      params={{ competitionId: mission.competitionId, missionId: mission.missionId }}
      className={buttonVariants()}
    >
      {m["mission.claim"]()}
    </Link>
  );
}

// The viewer's Team: the completions left and its claims, oldest first.
function TeamClaims({ mission, team }: { mission: Mission; team: Team }) {
  const limit = mission.maxCompletionsPerTeam;
  const approved = team.claims.filter((claim) => claim.status === "approved").length;
  const params = { competitionId: mission.competitionId, missionId: mission.missionId };
  // Relative times read against the moment the list first showed.
  const [now] = useState(Date.now);

  return (
    <Section
      title={m["mission.yourClaims"]()}
      lead={
        limit === null
          ? m["mission.unlimited"]()
          : m["mission.completionsLeft"]({ left: Math.max(limit - approved, 0), limit })
      }
    >
      {team.claims.length === 0 ? (
        <p className="text-body text-muted-foreground">{m["mission.noClaims"]()}</p>
      ) : (
        <RowList label={m["mission.yourClaims"]()}>
          {team.claims.map((claim) => (
            <ListRow
              key={claim.claimId}
              title={
                <Link
                  to="/c/$competitionId/missions/$missionId/claims/$claimId"
                  params={{ ...params, claimId: claim.claimId }}
                  className={rowTitleLink}
                >
                  {m["missionClaim.claimedAt"]({
                    date: formatRelative(claim.createdAt, now),
                  })}
                </Link>
              }
              status={<Badge {...statusBadge("claim", claim.status)} />}
              meta={
                claim.initiator === "reviewer" ? m["missionClaim.recordedByReviewer"]() : undefined
              }
            />
          ))}
        </RowList>
      )}
    </Section>
  );
}
