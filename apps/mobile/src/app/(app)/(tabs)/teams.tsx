import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { ScrollView, type View } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { canJoinTeams } from "../../../competition/standing";
import { Button, ButtonLink } from "../../../components/Button";
import { ListEmpty, ListRow, RowList, RowMeta } from "../../../components/ListRow";
import { Loading } from "../../../components/Loading";
import { UserIdentity } from "../../../components/UserIdentity";
import { InviteActions, RequestedActions, RequestSheet } from "../../../teams/JoinActions";
import { isInvite, joinOption } from "../../../teams/relations";

type Row = FunctionReturnType<typeof api.teams.listForViewer>["teams"][number];

// The selected Competition's live Teams in the backend's name order, flat
// (docs/design/screens.md#lists). A ScrollView rather than a FlatList: a
// Competition holds tens of Teams, and FlatList's windowing renders only the
// first ten rows under jest. A tapped invite push opens it at `?invite=`, which
// selects and scrolls to that row.
export default function Teams() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const list = useQuery(api.teams.listForViewer, { competitionId: competition._id });
  const { invite } = useLocalSearchParams<{ invite?: string }>();
  const scrollRef = useRef<ScrollView>(null);

  if (list === undefined) return <Loading />;

  const canJoin = canJoinTeams(competition.status, viewer);
  return (
    <ScrollView
      ref={scrollRef}
      className="flex-1 bg-background"
      contentContainerClassName="gap-4 p-4"
    >
      {canJoin && <ButtonLink href="/teams/new" label={m["teams.create"]()} variant="default" />}
      {list.teams.length === 0 ? (
        <ListEmpty sentence={m["teams.none"]()} />
      ) : (
        <RowList>
          {list.teams.map((row) => {
            const highlighted = isInvite(row, invite);
            return (
              <TeamRow
                key={row.teamId}
                row={row}
                canJoin={canJoin}
                highlighted={highlighted}
                onLayout={
                  highlighted
                    ? (y) => scrollRef.current?.scrollTo({ y, animated: true })
                    : undefined
                }
              />
            );
          })}
        </RowList>
      )}
    </ScrollView>
  );
}

// The row link holds what describes the Team; its join action sits below it, so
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
  const router = useRouter();
  const captain = "deleted" in row.captain ? m["user.deleted"]() : row.captain.displayName;
  const facts = [
    m["teams.memberCount"]({ count: row.memberCount, max: row.max }),
    m[`teams.joinPolicy.${row.joinPolicy}`](),
    canJoin ? relationNote(row) : undefined,
  ].filter((fact) => fact !== undefined);

  return (
    <ListRow
      href={{ pathname: "/teams/[teamId]", params: { teamId: row.teamId } }}
      label={[row.name, m["teams.captainNamed"]({ name: captain }), ...facts].join(", ")}
      title={row.name}
      meta={
        <>
          <UserIdentity user={row.captain} />
          <RowMeta>{facts.join(" · ")}</RowMeta>
        </>
      }
      actions={canJoin ? relationAction(row, () => router.navigate("/team")) : undefined}
      selected={highlighted}
      onLayout={onLayout}
    />
  );
}

type Relation = NonNullable<Row["relation"]>;

// Where the viewer stands with a Team: its relation, or with none yet (a
// signed-out viewer gets none at all) whether it is full or open to a request.
function standingOf(row: Row) {
  const kind = row.relation?.kind ?? "none";
  return kind === "none" ? joinOption(row) : kind;
}

// What stands between a Spectator and a Team with nothing pending: refused, or full.
const NOTE: Partial<Record<ReturnType<typeof standingOf>, () => string>> = {
  rejected: m["teams.rejected"],
  full: m["teams.full"],
};
const relationNote = (row: Row) => NOTE[standingOf(row)]?.();

// A Spectator's way into one Team during registration, named by the Team. A
// closed Team offers nothing more: its Invite only label already says so.
function relationAction(row: Row, onAccepted: () => void) {
  if (standingOf(row) === "request") return <JoinOption row={row} />;
  return pendingAction(row.relation ?? { kind: "none" }, row.name, onAccepted);
}

// An invite to answer or a request to withdraw.
function pendingAction(relation: Relation, team: string, onAccepted: () => void) {
  if (relation.kind === "invited") {
    return (
      <InviteActions
        joinRequestId={relation.joinRequestId}
        message={relation.message}
        team={team}
        // The viewer is a Player now and this tab has gone: follow them to My Team.
        onAccepted={onAccepted}
      />
    );
  }
  if (relation.kind === "requested")
    return <RequestedActions joinRequestId={relation.joinRequestId} team={team} />;
  return undefined;
}

function JoinOption({ row }: { row: Row }) {
  const [requesting, setRequesting] = useState(false);
  const opener = useRef<View>(null);
  return (
    <>
      <Button
        label={m["teams.requestToJoin"]()}
        accessibleName={m["teams.requestToJoinNamed"]({ team: row.name })}
        variant="outline"
        ref={opener}
        onPress={() => setRequesting(true)}
      />
      {requesting && (
        <RequestSheet
          teamId={row.teamId}
          teamName={row.name}
          trigger={opener}
          onClose={() => setRequesting(false)}
        />
      )}
    </>
  );
}
