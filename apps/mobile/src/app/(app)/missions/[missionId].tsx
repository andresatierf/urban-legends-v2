import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type ClaimBlock, claimBlockedText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Text } from "react-native";
import { formatInstant } from "../../../competition/format";
import { Badge } from "../../../components/Badge";
import { Button } from "../../../components/Button";
import { DetailScreen, DetailsSection, Section } from "../../../components/DetailScreen";
import { ListRow, RowList } from "../../../components/ListRow";
import { Loading } from "../../../components/Loading";
import {
  CLAIM_STATUS_LABEL,
  CLAIM_STATUS_TONE,
  MISSION_STATUS_LABEL,
  missionWindow,
} from "../../../missions/MissionParts";

type Mission = FunctionReturnType<typeof api.missions.get>;

// One Mission, for anyone who may read it: a draft is notFound unless the
// viewer manages the Competition, which useQuery throws to the (app)
// ErrorBoundary. Times are the Mission's Competition's, read from the Mission.
// A viewer on a live Team also sees the completions left, the Team's claims
// and Claim, pinned, and disabled with the reason missionClaims.create would give.
export default function MissionCard() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const mission = useQuery(api.missions.get, { missionId: missionId as Id<"missions"> });

  if (mission === undefined) return <Loading />;
  return (
    <DetailScreen
      title={mission.title}
      badge={missionBadge(mission.status)}
      meta={m["mission.meta"]({
        points: m["mission.points"]({ count: mission.points }),
        completed: m["mission.teamsCompleted"]({ count: mission.teamsCompleted }),
      })}
      footer={claimAction(mission)}
    >
      <DetailsSection
        facts={[
          [m["mission.criterion"](), mission.description],
          [
            m["entry.when"](),
            `${missionWindow(mission, mission.timezone)} · ${m["competition.timesIn"]({ timezone: mission.timezone })}`,
          ],
          [m["mission.completions"](), completionsLeft(mission)],
        ]}
      />
      <TeamClaims mission={mission} />
    </DetailScreen>
  );
}

// An open Mission shows no Badge; a closed or draft one is neutral.
function missionBadge(status: Mission["status"]) {
  if (status === "open") return undefined;
  return <Badge tone="neutral" label={MISSION_STATUS_LABEL[status]()} />;
}

// A Player's completions left; nothing for a viewer with no live Team.
function completionsLeft({ team, maxCompletionsPerTeam: limit }: Mission) {
  if (team === undefined) return undefined;
  if (limit === null) return m["mission.unlimited"]();
  const approved = team.claims.filter((claim) => claim.status === "approved").length;
  return m["mission.completionsLeft"]({ left: Math.max(limit - approved, 0), limit });
}

// Why Claim is disabled, when it is.
function claimDisabledReason(blockedBy: ClaimBlock | undefined) {
  return blockedBy === undefined ? undefined : claimBlockedText(blockedBy);
}

// The one primary action, pinned: Claim, for a viewer on a live Team.
function claimAction(mission: Mission) {
  if (mission.team === undefined) return undefined;
  return <ClaimButton mission={mission} />;
}

function ClaimButton({ mission }: { mission: Mission }) {
  const router = useRouter();
  return (
    <Button
      label={m["mission.claim"]()}
      disabledReason={claimDisabledReason(mission.claimBlockedBy)}
      onPress={() =>
        router.push({
          pathname: "/missions/[missionId]/claim",
          params: { missionId: mission.missionId },
        })
      }
    />
  );
}

function TeamClaims({ mission }: { mission: Mission }) {
  const team = mission.team;
  if (team === undefined) return null;
  return (
    <Section title={m["mission.yourClaims"]()}>
      {team.claims.length === 0 ? (
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["mission.noClaims"]()}
        </Text>
      ) : (
        <RowList>
          {team.claims.map((claim) => {
            const title = m["missionClaim.claimedOn"]({
              date: formatInstant(claim.createdAt, mission.timezone),
            });
            const status = CLAIM_STATUS_LABEL[claim.status]();
            return (
              <ListRow
                key={claim.claimId}
                href={{ pathname: "/claims/[claimId]", params: { claimId: claim.claimId } }}
                label={m["detail.fact"]({ label: title, value: status })}
                title={title}
                trailing={<Badge tone={CLAIM_STATUS_TONE[claim.status]} label={status} />}
              />
            );
          })}
        </RowList>
      )}
    </Section>
  );
}
