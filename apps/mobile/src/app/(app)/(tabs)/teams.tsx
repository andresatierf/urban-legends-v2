import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { canJoinTeams } from "../../../competition/standing";
import { ActionButton } from "../../../components/ActionButton";
import { EmptyState } from "../../../components/EmptyState";
import { LinkButton } from "../../../components/LinkButton";
import { LoadingView } from "../../../components/LoadingView";
import { UserIdentity } from "../../../components/UserIdentity";
import { InviteActions, RequestedActions, RequestSheet } from "../../../teams/JoinActions";
import { isInvite, joinOption } from "../../../teams/relations";

type Row = FunctionReturnType<typeof api.teams.listForViewer>["teams"][number];

// The selected Competition's live Teams in the backend's name order. A
// ScrollView rather than a FlatList: a Competition holds tens of Teams, and
// FlatList's windowing renders only the first ten rows under jest. A tapped
// invite push opens it at `?invite=`, which marks and scrolls to that row.
export default function Teams() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const list = useQuery(api.teams.listForViewer, { competitionId: competition._id });
  const { invite } = useLocalSearchParams<{ invite?: string }>();
  const scrollRef = useRef<ScrollView>(null);

  if (list === undefined) return <LoadingView />;

  const canCreate = canJoinTeams(competition.status, viewer);
  const create = canCreate ? (
    <LinkButton href="/teams/new" label={m["teams.create"]()} />
  ) : undefined;

  if (list.teams.length === 0) {
    return (
      <EmptyState title={m["teams.emptyTitle"]()} body={m["teams.emptyBody"]()} actions={create} />
    );
  }

  return (
    <ScrollView
      ref={scrollRef}
      className="flex-1 bg-background"
      contentContainerClassName="gap-3 p-6"
    >
      {create}
      {list.teams.map((row) => {
        const highlighted = isInvite(row, invite);
        return (
          <TeamRow
            key={row.teamId}
            row={row}
            canJoin={canCreate}
            highlighted={highlighted}
            onLayout={
              highlighted ? (y) => scrollRef.current?.scrollTo({ y, animated: true }) : undefined
            }
          />
        );
      })}
    </ScrollView>
  );
}

// The Link holds what describes the Team; the join action sits beside it, so
// pressing a button never navigates.
function TeamRow({
  row,
  canJoin,
  highlighted,
  onLayout,
}: {
  row: Row;
  canJoin: boolean;
  highlighted: boolean;
  onLayout: ((y: number) => void) | undefined;
}) {
  return (
    <View
      testID={`team-row-${row.teamId}`}
      accessibilityState={{ selected: highlighted }}
      onLayout={onLayout && ((event) => onLayout(event.nativeEvent.layout.y))}
      className={`gap-3 rounded-lg border bg-card p-4 ${highlighted ? "border-primary" : "border-border"}`}
    >
      <Link href={{ pathname: "/teams/[teamId]", params: { teamId: row.teamId } }} asChild>
        <Pressable accessibilityRole="link" className="gap-2">
          <Text className="font-sans font-semibold text-card-foreground">{row.name}</Text>
          <UserIdentity user={row.captain} />
          <View className="flex-row gap-4">
            <Text className="font-sans font-regular text-muted-foreground">
              {m["teams.memberCount"]({ count: row.memberCount, max: row.max })}
            </Text>
            <Text className="font-sans font-regular text-muted-foreground">
              {m[`teams.joinPolicy.${row.joinPolicy}`]()}
            </Text>
          </View>
        </Pressable>
      </Link>
      {canJoin && <RelationAction row={row} />}
    </View>
  );
}

// A Spectator's way into one Team during registration. A closed Team offers
// nothing more: its Invite only label already says so.
function RelationAction({ row }: { row: Row }) {
  const router = useRouter();
  // `none` when there is nothing between the viewer and the Team.
  const relation = row.relation ?? { kind: "none" as const };

  if (relation.kind === "invited") {
    return (
      <InviteActions
        joinRequestId={relation.joinRequestId}
        message={relation.message}
        // The viewer is a Player now and this tab has gone: follow them to My Team.
        onAccepted={() => router.navigate("/team")}
      />
    );
  }
  if (relation.kind === "requested")
    return <RequestedActions joinRequestId={relation.joinRequestId} />;
  return <SettledRelation kind={relation.kind} row={row} />;
}

// A relation with nothing pending: refused, already on the Team, or none yet.
function SettledRelation({ kind, row }: { kind: "rejected" | "member" | "none"; row: Row }) {
  if (kind === "rejected")
    return (
      <Text className="font-sans font-regular text-muted-foreground">{m["teams.rejected"]()}</Text>
    );
  if (kind === "member") return null;
  return <JoinOption row={row} />;
}

function JoinOption({ row }: { row: Row }) {
  const [requesting, setRequesting] = useState(false);
  const option = joinOption(row);

  if (option === "full")
    return (
      <Text className="font-sans font-regular text-muted-foreground">{m["teams.full"]()}</Text>
    );
  if (option === "none") return null;
  return (
    <>
      <ActionButton
        label={m["teams.requestToJoin"]()}
        variant="outline"
        onPress={() => setRequesting(true)}
      />
      {requesting && (
        <RequestSheet
          teamId={row.teamId}
          teamName={row.name}
          onClose={() => setRequesting(false)}
        />
      )}
    </>
  );
}
