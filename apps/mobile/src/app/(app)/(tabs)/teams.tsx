import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Link } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { EmptyState } from "../../../components/EmptyState";
import { LinkButton } from "../../../components/LinkButton";
import { LoadingView } from "../../../components/LoadingView";
import { UserIdentity } from "../../../components/UserIdentity";

type Row = FunctionReturnType<typeof api.teams.listForViewer>["teams"][number];

// The selected Competition's live Teams in the backend's name order. A
// ScrollView rather than a FlatList: a Competition holds tens of Teams, and
// FlatList's windowing renders only the first ten rows under jest.
export default function Teams() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const list = useQuery(api.teams.listForViewer, { competitionId: competition._id });

  if (list === undefined) return <LoadingView />;

  const canCreate =
    viewer !== undefined &&
    "membership" in viewer &&
    viewer.membership === "spectator" &&
    competition.status === "registration";
  const create = canCreate ? <LinkButton href="/teams/new" label={m["teams.create"]()} /> : undefined;

  if (list.teams.length === 0) {
    return <EmptyState title={m["teams.emptyTitle"]()} body={m["teams.emptyBody"]()} actions={create} />;
  }

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-3 p-6">
      {create}
      {list.teams.map((row) => (
        <TeamRow key={row.teamId} row={row} />
      ))}
    </ScrollView>
  );
}

function TeamRow({ row }: { row: Row }) {
  return (
    <Link href={{ pathname: "/teams/[teamId]", params: { teamId: row.teamId } }} asChild>
      <Pressable accessibilityRole="link" className="gap-2 rounded-lg border border-border bg-card p-4">
        <Text className="font-sans font-medium text-card-foreground">{row.name}</Text>
        <UserIdentity user={row.captain} />
        <View className="flex-row gap-4">
          <Text className="font-sans text-muted-foreground">
            {m["teams.memberCount"]({ count: row.memberCount, max: row.max })}
          </Text>
          <Text className="font-sans text-muted-foreground">{m[`teams.joinPolicy.${row.joinPolicy}`]()}</Text>
        </View>
      </Pressable>
    </Link>
  );
}
