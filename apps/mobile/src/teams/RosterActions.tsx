import { api } from "@urban-legends/backend/api";
import type { Membership } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { useState } from "react";
import { Text, View } from "react-native";
import { useCompetition } from "../competition/SelectedCompetitionProvider";
import { ActionButton } from "../components/ActionButton";
import { ConfirmSheet } from "../components/ConfirmSheet";
import { LinkButton } from "../components/LinkButton";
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
  const leave = useMutation(api.teams.leave);
  const [confirming, setConfirming] = useState(false);

  if (competition.status === "ended") return null;

  const { min } = team.teamSize;
  const captain = membership === "captain";
  const solo = team.memberCount === 1;

  return (
    <View className="gap-3">
      {team.memberCount < min && (
        <Text className="font-sans text-muted-foreground">
          {m["teams.belowMinimum"]({ min, needed: min - team.memberCount })}
        </Text>
      )}
      {captain && <LinkButton href="/team/edit" label={m["teams.edit"]()} />}
      <ActionButton
        label={captain && solo ? m["teams.disband"]() : m["teams.leave"]()}
        disabled={captain && !solo}
        variant="outline"
        onPress={() => setConfirming(true)}
      />
      {captain && !solo && <Text className="font-sans text-muted-foreground">{m["teams.transferFirst"]()}</Text>}
      {confirming && (
        <ConfirmSheet
          title={captain ? m["teams.disbandTitle"]({ name: team.name }) : m["teams.leaveTitle"]({ name: team.name })}
          body={captain ? m["teams.disbandBody"]() : m["teams.leaveBody"]()}
          confirmLabel={captain ? m["teams.disband"]() : m["teams.leave"]()}
          onConfirm={() => leave({ teamId: team.teamId })}
          onClose={() => setConfirming(false)}
        />
      )}
    </View>
  );
}

type Confirming = "transfer" | "remove" | null;

/** In each other member's roster row, for the Captain: Transfer captaincy and Remove. */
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
  const transferCaptaincy = useMutation(api.teams.transferCaptaincy);
  const removeMember = useMutation(api.teams.removeMember);
  const [confirming, setConfirming] = useState<Confirming>(null);

  if (membership !== "captain" || competition.status === "ended" || member.role === "captain") return null;

  const name = "deleted" in member.user ? m["user.deleted"]() : member.user.displayName;
  const args = { teamId: team.teamId, userId: member.userId };
  const close = () => setConfirming(null);

  return (
    <View className="flex-row gap-2 pt-2">
      <View className="flex-1">
        <ActionButton label={m["teams.transfer"]()} variant="outline" onPress={() => setConfirming("transfer")} />
      </View>
      <View className="flex-1">
        <ActionButton label={m["teams.remove"]()} variant="outline" onPress={() => setConfirming("remove")} />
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
