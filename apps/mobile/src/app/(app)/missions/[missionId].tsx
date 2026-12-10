import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type ClaimBlock, claimBlockedText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { formatInstant } from "../../../competition/format";
import { ActionButton } from "../../../components/ActionButton";
import { LoadingView } from "../../../components/LoadingView";
import { CLAIM_STATUS_LABEL, missionWindow } from "../../../missions/MissionParts";

type Mission = FunctionReturnType<typeof api.missions.get>;
type Team = NonNullable<Mission["team"]>;

// One Mission, for anyone who may read it: a draft is notFound unless the
// viewer manages the Competition, which useQuery throws to the (app)
// ErrorBoundary. Times are the Mission's Competition's, read from the Mission.
// A viewer on a live Team also sees the completions left, the Team's claims
// and Claim, which is disabled with the reason missionClaims.create would give.
export default function MissionCard() {
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const mission = useQuery(api.missions.get, { missionId: missionId as Id<"missions"> });

  if (mission === undefined) return <LoadingView />;
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-6">
      <View className="gap-1">
        <View className="flex-row items-start justify-between gap-3">
          <Text
            accessibilityRole="header"
            className="flex-1 font-sans text-heading font-semibold text-foreground"
          >
            {mission.title}
          </Text>
          <Text className="font-sans font-semibold text-foreground">
            {m["mission.points"]({ count: mission.points })}
          </Text>
        </View>
        <Text className="font-sans font-regular text-foreground">
          {missionWindow(mission, mission.timezone)}
        </Text>
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["competition.timesIn"]({ timezone: mission.timezone })}
        </Text>
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["mission.teamsCompleted"]({ count: mission.teamsCompleted })}
        </Text>
      </View>

      <Text className="font-sans font-regular text-foreground">{mission.description}</Text>

      {mission.team !== undefined && <TeamSection mission={mission} team={mission.team} />}
    </ScrollView>
  );
}

// Why the disabled Claim is disabled. A viewer on no Team sees no Team section at all.
function ClaimBlocked({ blockedBy }: { blockedBy: ClaimBlock | undefined }) {
  if (blockedBy === undefined || blockedBy === "notOnTeam") return null;
  return (
    <Text className="font-sans text-body font-regular text-muted-foreground">
      {claimBlockedText(blockedBy)}
    </Text>
  );
}

function TeamSection({ mission, team }: { mission: Mission; team: Team }) {
  const limit = mission.maxCompletionsPerTeam;
  const approved = team.claims.filter((claim) => claim.status === "approved").length;
  const router = useRouter();

  return (
    <View className="gap-4">
      <Text className="font-sans font-semibold text-foreground">
        {limit === null
          ? m["mission.unlimited"]()
          : m["mission.completionsLeft"]({ left: Math.max(limit - approved, 0), limit })}
      </Text>

      <View className="gap-2">
        <ActionButton
          label={m["mission.claim"]()}
          disabled={!mission.canClaim}
          onPress={() =>
            router.push({
              pathname: "/missions/[missionId]/claim",
              params: { missionId: mission.missionId },
            })
          }
        />
        <ClaimBlocked blockedBy={mission.claimBlockedBy} />
      </View>

      <View className="gap-3">
        <Text
          accessibilityRole="header"
          className="font-sans text-title font-semibold text-foreground"
        >
          {m["mission.yourClaims"]()}
        </Text>
        {team.claims.length === 0 ? (
          <Text className="font-sans font-regular text-muted-foreground">
            {m["mission.noClaims"]()}
          </Text>
        ) : (
          team.claims.map((claim) => (
            <Link
              key={claim.claimId}
              href={{ pathname: "/claims/[claimId]", params: { claimId: claim.claimId } }}
              asChild
            >
              <Pressable
                testID={`claim-${claim.claimId}`}
                accessibilityRole="link"
                className="flex-row items-center justify-between gap-3 rounded-lg border border-border bg-card p-4"
              >
                <Text className="flex-1 font-sans text-body font-regular text-muted-foreground">
                  {m["missionClaim.claimedOn"]({
                    date: formatInstant(claim.createdAt, mission.timezone),
                  })}
                </Text>
                <Text className="font-sans text-body font-semibold text-card-foreground">
                  {CLAIM_STATUS_LABEL[claim.status]()}
                </Text>
              </Pressable>
            </Link>
          ))
        )}
      </View>
    </View>
  );
}
