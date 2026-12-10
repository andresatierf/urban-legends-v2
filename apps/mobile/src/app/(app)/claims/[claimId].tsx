import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { refusalCode, refusalMessage } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Link, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { ActionButton } from "../../../components/ActionButton";
import { ConfirmSheet } from "../../../components/ConfirmSheet";
import { LinkButton } from "../../../components/LinkButton";
import { LoadingView } from "../../../components/LoadingView";
import { EvidenceStrip } from "../../../entries/EvidenceThumbnail";
import { ENTRY_STATUS_LABEL } from "../../../entries/EntryParts";
import { CLAIM_STATUS_LABEL } from "../../../missions/MissionParts";

type Claim = FunctionReturnType<typeof api.missionClaims.get>;

// One MissionClaim, gated by missionClaims.get rather than by Membership: the
// Team's members and its reviewers read it at any status, any signed-in User
// once approved. Anyone else gets notFound, which useQuery throws to the (app)
// ErrorBoundary. Evidence ids come only with viewEvidence, so a stranger sees
// no thumbnails. No review actions on mobile.
export default function MissionClaim() {
  const { claimId } = useLocalSearchParams<{ claimId: string }>();
  const claim = useQuery(api.missionClaims.get, { claimId: claimId as Id<"missionClaims"> });

  if (claim === undefined) return <LoadingView />;
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-6">
      <ClaimHeader claim={claim} />
      <ClaimNotes claim={claim} />
      <ClaimActions claim={claim} />
      <LinkedEntries entries={claim.linkedEntries} />
      <ClaimEvidence evidence={claim.evidence} />
    </ScrollView>
  );
}

function ClaimHeader({ claim }: { claim: Claim }) {
  return (
    <View className="gap-1">
      <View className="flex-row items-start justify-between gap-3">
        <Link
          href={{ pathname: "/missions/[missionId]", params: { missionId: claim.missionId } }}
          asChild
        >
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={m["missionClaim.openMission"]({ title: claim.missionTitle })}
            className="flex-1"
          >
            <Text
              accessibilityRole="header"
              className="font-sans text-heading font-semibold text-foreground"
            >
              {claim.missionTitle}
            </Text>
          </Pressable>
        </Link>
        <Text className="font-sans font-semibold text-foreground">
          {CLAIM_STATUS_LABEL[claim.status]()}
        </Text>
      </View>
      {claim.initiator === "reviewer" && (
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["missionClaim.recordedByReviewer"]()}
        </Text>
      )}
    </View>
  );
}

// Why the claim was rejected, if it was, and the Team's note.
function ClaimNotes({ claim }: { claim: Claim }) {
  return (
    <>
      {claim.rejectionReason !== undefined && (
        <Text className="font-sans font-regular text-destructive">
          {m["entry.rejectionReason"]({ reason: claim.rejectionReason })}
        </Text>
      )}
      {claim.note !== undefined && (
        <Text className="font-sans font-regular text-foreground">{claim.note}</Text>
      )}
    </>
  );
}

function LinkedEntries({ entries }: { entries: Claim["linkedEntries"] }) {
  if (entries.length === 0) return null;

  return (
    <View className="gap-3">
      <Text
        accessibilityRole="header"
        className="font-sans text-title font-semibold text-foreground"
      >
        {m["missionClaim.linkedEntries"]()}
      </Text>
      {entries.map((entry) => (
        <Link
          key={entry.entryId}
          href={{ pathname: "/entries/[entryId]", params: { entryId: entry.entryId } }}
          asChild
        >
          <Pressable
            testID={`linked-${entry.entryId}`}
            accessibilityRole="link"
            className="flex-row items-center justify-between gap-3 rounded-lg border border-border bg-card p-4"
          >
            <Text className="flex-1 font-sans font-semibold text-card-foreground">
              {entry.tierLabel}
            </Text>
            <Text className="font-sans text-body font-regular text-card-foreground">
              {ENTRY_STATUS_LABEL[entry.status]()}
            </Text>
          </Pressable>
        </Link>
      ))}
    </View>
  );
}

function ClaimEvidence({ evidence }: { evidence: Claim["evidence"] }) {
  if (evidence === undefined || evidence.length === 0) return null;

  return (
    <View className="gap-3">
      <Text
        accessibilityRole="header"
        className="font-sans text-title font-semibold text-foreground"
      >
        {m["entry.evidence"]()}
      </Text>
      <EvidenceStrip evidenceIds={evidence.map(({ evidenceId }) => evidenceId)} />
    </View>
  );
}

// A claim reviewed or withdrawn since the screen loaded is `invalidTransition`.
function withdrawRefusal(error: unknown): string {
  return refusalCode(error) === "invalidTransition"
    ? m["missionClaim.changedMeanwhile"]()
    : refusalMessage(error);
}

/**
 * Edit (opening Edit claim) and Withdraw for the creator or Captain on a
 * pending claim (`canEdit`, `canWithdraw`, which already need an `active`
 * Competition). The open sheet stays up when the claim moves on underneath it,
 * so its write is refused inline. The claim stays
 * readable once withdrawn, so the screen stays and shows its new status.
 */
function ClaimActions({ claim }: { claim: Claim }) {
  const withdraw = useMutation(api.missionClaims.withdraw);
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      {claim.canEdit && (
        <LinkButton
          href={{ pathname: "/claims/[claimId]/edit", params: { claimId: claim.claimId } }}
          label={m["missionClaim.edit"]()}
        />
      )}
      {claim.canWithdraw && (
        <ActionButton
          label={m["missionClaim.withdraw"]()}
          variant="outline"
          onPress={() => setConfirming(true)}
        />
      )}
      {confirming && (
        <ConfirmSheet
          title={m["missionClaim.withdrawTitle"]()}
          body={m["missionClaim.withdrawBody"]()}
          confirmLabel={m["missionClaim.withdraw"]()}
          describeRefusal={withdrawRefusal}
          onConfirm={() => withdraw({ claimId: claim.claimId })}
          onClose={() => setConfirming(false)}
        />
      )}
    </>
  );
}
