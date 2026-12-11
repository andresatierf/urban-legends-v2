import { api } from "@urban-legends/backend/api";
import { leaveOutcome, type Membership, membersNeeded } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { useState } from "react";
import { Text, View } from "react-native";
import { useCompetition } from "../competition/SelectedCompetitionProvider";
import { Button, ButtonLink } from "../components/Button";
import { ConfirmSheet } from "../components/ConfirmSheet";
import { displayName } from "../entries/EntryFields";
import { canManageMember } from "./roster";
import type { RosterMember, Team } from "./TeamDetails";

// My Team's writes, under TeamDetails. Nothing here shows once the Competition
// has ended: the roster is frozen. The server re-checks every one of them.

/**
 * After the roster: the below-minimum notice, the Captain's Edit team, and
 * Leave. A Captain with others on the Team must transfer captaincy first; one
 * alone on it disbands the Team by leaving.
 */
export function MyTeamFooter({ team, membership }: { team: Team; membership: Membership }) {
  const competition = useCompetition();
  if (competition.status === "ended") return null;

  return (
    <View className="gap-3">
      <BelowMinimum team={team} />
      {membership === "captain" && <ButtonLink href="/team/edit" label={m["teams.edit"]()} />}
      <LeaveTeam team={team} membership={membership} />
    </View>
  );
}

function BelowMinimum({ team }: { team: Team }) {
  const needed = membersNeeded(team);
  if (needed === 0) return null;
  return (
    <Text className="font-sans font-regular text-muted-foreground">
      {m["teams.belowMinimum"]({ min: team.teamSize.min, needed })}
    </Text>
  );
}

function LeaveTeam({ team, membership }: { team: Team; membership: Membership }) {
  const [confirming, setConfirming] = useState(false);
  const outcome = leaveOutcome(membership, team.memberCount);
  const disbands = outcome === "disband";
  const mustTransferFirst = outcome === "transferFirst";

  return (
    <>
      <Button
        label={disbands ? m["teams.disband"]() : m["teams.leave"]()}
        disabledReason={mustTransferFirst ? m["teams.transferFirst"]() : undefined}
        variant="destructive-outline"
        onPress={() => setConfirming(true)}
      />
      {confirming && (
        <LeaveSheet
          team={team}
          captain={membership === "captain"}
          onClose={() => setConfirming(false)}
        />
      )}
    </>
  );
}

// A Captain can only confirm a Leave alone on the Team, which disbands it.
function LeaveSheet({
  team,
  captain,
  onClose,
}: {
  team: Team;
  captain: boolean;
  onClose: () => void;
}) {
  const leave = useMutation(api.teams.leave);

  return (
    <ConfirmSheet
      title={
        captain
          ? m["teams.disbandTitle"]({ name: team.name })
          : m["teams.leaveTitle"]({ name: team.name })
      }
      body={captain ? m["teams.disbandBody"]() : m["teams.leaveBody"]()}
      confirmLabel={captain ? m["teams.disband"]() : m["teams.leave"]()}
      onConfirm={() => leave({ teamId: team.teamId })}
      onClose={onClose}
    />
  );
}

type Confirming = "transfer" | "remove" | null;

/** Under each other member's row, for the Captain: Transfer and Remove, named by them. */
export function MemberActions({
  member,
  team,
  membership,
}: {
  member: RosterMember;
  team: Team;
  membership: Membership;
}) {
  const competition = useCompetition();
  if (!canManageMember(membership, competition.status, member.role)) return null;
  return <CaptainMemberActions member={member} team={team} />;
}

function CaptainMemberActions({ member, team }: { member: RosterMember; team: Team }) {
  const transferCaptaincy = useMutation(api.teams.transferCaptaincy);
  const removeMember = useMutation(api.teams.removeMember);
  const [confirming, setConfirming] = useState<Confirming>(null);

  const name = displayName(member.user);
  const args = { teamId: team.teamId, userId: member.userId };
  const close = () => setConfirming(null);

  return (
    <View className="flex-row flex-wrap gap-2">
      <View className="grow">
        <Button
          label={m["teams.transferTo"]({ name })}
          variant="outline"
          onPress={() => setConfirming("transfer")}
        />
      </View>
      <View className="grow">
        <Button
          label={m["teams.removeMember"]({ name })}
          variant="destructive-outline"
          onPress={() => setConfirming("remove")}
        />
      </View>
      {confirming === "transfer" && (
        <ConfirmSheet
          title={m["teams.transferTitle"]({ name })}
          body={m["teams.transferBody"]()}
          confirmLabel={m["teams.transfer"]()}
          onConfirm={() => transferCaptaincy(args)}
          onClose={close}
        />
      )}
      {confirming === "remove" && (
        <ConfirmSheet
          title={m["teams.removeTitle"]({ name })}
          body={m["teams.removeBody"]()}
          confirmLabel={m["teams.remove"]()}
          onConfirm={() => removeMember(args)}
          onClose={close}
        />
      )}
    </View>
  );
}
