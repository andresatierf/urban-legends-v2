import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { refusalCode, refusalMessage } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { formatInstant } from "../../../competition/format";
import { Badge } from "../../../components/Badge";
import { Button, ButtonLink } from "../../../components/Button";
import { ConfirmSheet } from "../../../components/ConfirmSheet";
import { DetailScreen, DetailsSection, History, Section } from "../../../components/DetailScreen";
import { ListRow, RowList } from "../../../components/ListRow";
import { Loading } from "../../../components/Loading";
import { TextLink } from "../../../components/TextLink";
import { ENTRY_STATUS_LABEL, ENTRY_STATUS_TONE } from "../../../entries/EntryParts";
import { EvidenceGrid } from "../../../entries/EvidenceThumbnail";
import { CLAIM_STATUS_LABEL, CLAIM_STATUS_TONE } from "../../../missions/MissionParts";

type Claim = FunctionReturnType<typeof api.missionClaims.get>;

// One MissionClaim, gated by missionClaims.get rather than by Membership: the
// Team's members and its reviewers read it at any status, any signed-in User
// once approved. Anyone else gets notFound, which useQuery throws to the (app)
// ErrorBoundary. Evidence ids come only with viewEvidence, so a stranger sees
// no Evidence. No review actions on mobile.
export default function MissionClaim() {
  const { claimId } = useLocalSearchParams<{ claimId: string }>();
  const claim = useQuery(api.missionClaims.get, { claimId: claimId as Id<"missionClaims"> });

  if (claim === undefined) return <Loading />;
  return (
    <DetailScreen
      title={claim.missionTitle}
      badge={
        <Badge tone={CLAIM_STATUS_TONE[claim.status]} label={CLAIM_STATUS_LABEL[claim.status]()} />
      }
      meta={claim.initiator === "reviewer" ? m["missionClaim.recordedByReviewer"]() : undefined}
      footer={editAction(claim)}
    >
      <MissionLink claim={claim} />
      <DetailsSection
        facts={[
          [m["missionClaim.noteFact"](), claim.note],
          [m["entry.reason"](), claim.rejectionReason],
        ]}
      />
      <LinkedEntries entries={claim.linkedEntries} />
      <ClaimEvidence evidence={claim.evidence} />
      <History rows={claimHistory(claim)} />
      <WithdrawAction claim={claim} />
    </DetailScreen>
  );
}

// The title is the heading; the way to its Mission is a separate link, never
// a heading inside a link (docs/design/accessibility-mobile.md#roles-and-labels).
function MissionLink({ claim }: { claim: Claim }) {
  const router = useRouter();
  return (
    <TextLink
      label={m["missionClaim.openMission"]({ title: claim.missionTitle })}
      onPress={() =>
        router.push({ pathname: "/missions/[missionId]", params: { missionId: claim.missionId } })
      }
    />
  );
}

function LinkedEntries({ entries }: { entries: Claim["linkedEntries"] }) {
  if (entries.length === 0) return null;

  return (
    <Section title={m["missionClaim.linkedEntries"]()}>
      <RowList>
        {entries.map((entry) => {
          const status = ENTRY_STATUS_LABEL[entry.status]();
          return (
            <ListRow
              key={entry.entryId}
              href={{ pathname: "/entries/[entryId]", params: { entryId: entry.entryId } }}
              label={m["detail.fact"]({ label: entry.tierLabel, value: status })}
              title={entry.tierLabel}
              trailing={<Badge tone={ENTRY_STATUS_TONE[entry.status]} label={status} />}
            />
          );
        })}
      </RowList>
    </Section>
  );
}

function ClaimEvidence({ evidence }: { evidence: Claim["evidence"] }) {
  if (evidence === undefined || evidence.length === 0) return null;

  return (
    <Section title={m["entry.evidence"]()}>
      <EvidenceGrid
        items={evidence.map(({ evidenceId }, index) => ({
          evidenceId,
          label: m["missionClaim.evidenceItem"]({ index: index + 1 }),
        }))}
      />
    </Section>
  );
}

function claimHistory(claim: Claim) {
  const rows: Array<{ at: string; text: string }> = [
    { at: formatInstant(claim.createdAt, claim.timezone), text: m["missionClaim.claimed"]() },
  ];
  if (claim.reviewedAt !== undefined)
    rows.push({
      at: formatInstant(claim.reviewedAt, claim.timezone),
      text: m["detail.reviewed"]({ status: CLAIM_STATUS_LABEL[claim.status]() }),
    });
  return rows;
}

// The one primary action, pinned: Edit claim for the creator or Captain on a
// pending claim (`canEdit`, which already needs an `active` Competition).
function editAction(claim: Claim) {
  if (!claim.canEdit) return undefined;
  return (
    <ButtonLink
      href={{ pathname: "/claims/[claimId]/edit", params: { claimId: claim.claimId } }}
      label={m["missionClaim.edit"]()}
      variant="default"
    />
  );
}

// A claim reviewed or withdrawn since the screen loaded is `invalidTransition`.
function withdrawRefusal(error: unknown): string {
  return refusalCode(error) === "invalidTransition"
    ? m["missionClaim.changedMeanwhile"]()
    : refusalMessage(error);
}

/**
 * Withdraw for the creator or Captain on a pending claim. The open sheet stays
 * up when the claim moves on underneath it, so its write is refused inline.
 * The claim stays readable once withdrawn, so the screen stays and shows its
 * new status.
 */
function WithdrawAction({ claim }: { claim: Claim }) {
  const withdraw = useMutation(api.missionClaims.withdraw);
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      {claim.canWithdraw && (
        <Button
          label={m["missionClaim.withdraw"]()}
          variant="destructive-outline"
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
