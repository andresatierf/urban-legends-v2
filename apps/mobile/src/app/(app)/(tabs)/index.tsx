import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Link } from "expo-router";
import type { ReactNode } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { formatInstant } from "../../../competition/format";
import {
  type CompetitionRow,
  useCompetition,
} from "../../../competition/SelectedCompetitionProvider";
import {
  hasCompetitionRoleOrAdmin,
  homeCards,
  membershipIn,
  teamIdIn,
  type Viewer,
} from "../../../competition/standing";
import { STATUS_LABEL, STATUS_TONE } from "../../../competition/status";
import { Badge } from "../../../components/Badge";
import { ButtonLink } from "../../../components/Button";
import { TextLink } from "../../../components/TextLink";
import { InviteActions, RequestedActions } from "../../../teams/JoinActions";
import { pendingRelations } from "../../../teams/relations";
import { TeamPoints } from "../../../teams/TeamPoints";

export default function Home() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const { timezone } = competition;
  const at = (ms: number) => formatInstant(ms, timezone);
  const { requestsFor, entriesNeedingYou } = homeCards(competition.status, viewer);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-6">
      <View className="gap-1">
        <Text
          accessibilityRole="header"
          className="font-sans text-heading font-semibold text-foreground"
        >
          {competition.name}
        </Text>
        <Badge tone={STATUS_TONE[competition.status]} label={STATUS_LABEL[competition.status]()} />
      </View>

      <View className="gap-1">
        <Text className="font-sans font-regular text-foreground">
          {m["competition.registrationPeriod"]({
            start: at(competition.registrationOpensAt),
            end: at(competition.registrationClosesAt),
          })}
        </Text>
        <Text className="font-sans font-regular text-foreground">
          {m["competition.scoringWindow"]({
            start: at(competition.startsAt),
            end: at(competition.endsAt),
          })}
        </Text>
        <Text className="font-sans font-regular text-muted-foreground">
          {m["competition.timesIn"]({ timezone })}
        </Text>
      </View>

      <MembershipCard competition={competition} viewer={viewer} />

      {requestsFor !== undefined && <NeedsYou teamId={requestsFor} />}

      {entriesNeedingYou && <EntriesNeedingYou competition={competition} />}

      {hasCompetitionRoleOrAdmin(viewer) && <OpenOnWeb competitionId={competition._id} />}
    </ScrollView>
  );
}

// Reviewing and managing live on the web; the phone only points there.
function OpenOnWeb({ competitionId }: { competitionId: Id<"competitions"> }) {
  // Static `process.env.EXPO_PUBLIC_*` access: Expo inlines only that exact form.
  const openOnWeb = () =>
    void Linking.openURL(`${process.env.EXPO_PUBLIC_WEB_URL}/c/${competitionId}`);

  return (
    <View className="gap-2 rounded-lg border border-border bg-card p-4">
      <Text className="font-sans font-regular text-card-foreground">
        {m["competition.roleHolder"]()}
      </Text>
      <TextLink
        label={m["competition.openOnWeb"]()}
        hint={m["common.opensInBrowser"]()}
        onPress={openOnWeb}
      />
    </View>
  );
}

// The viewer's own Team, or for a Spectator the way into one while registration
// is open and a read-only line after it. Nothing until the Membership is known.
function MembershipCard({
  competition,
  viewer,
}: {
  competition: CompetitionRow;
  viewer: Viewer | undefined;
}) {
  const membership = membershipIn(viewer);
  const teamId = teamIdIn(viewer);
  if (membership === undefined) return null;
  if (teamId !== undefined) return <TeamCard teamId={teamId} captain={membership === "captain"} />;
  if (competition.status !== "registration") {
    return (
      <Text className="font-sans font-regular text-muted-foreground">
        {m["overview.spectatorReadOnly"]()}
      </Text>
    );
  }
  return <JoinCard competitionId={competition._id} />;
}

// A Spectator's way onto a Team: their pending invites and requests, read from
// the same relations the Teams tab shows, then Create and Browse.
function JoinCard({ competitionId }: { competitionId: Id<"competitions"> }) {
  const list = useQuery(api.teams.listForViewer, { competitionId });
  const { invites, requests } = pendingRelations(list?.teams);

  return (
    <View className="gap-3 rounded-lg border border-border bg-card p-4">
      <View className="gap-1">
        <Text className="font-sans font-semibold text-card-foreground">
          {m["overview.joinTitle"]()}
        </Text>
        <Text className="font-sans font-regular text-muted-foreground">
          {m["overview.joinBody"]()}
        </Text>
      </View>
      <PendingList heading={m["overview.invitesHeading"]()}>
        {invites.map(({ teamId, name, relation }) => (
          <PendingTeam key={teamId} testID={`invite-${relation.joinRequestId}`} name={name}>
            <InviteActions joinRequestId={relation.joinRequestId} message={relation.message} />
          </PendingTeam>
        ))}
      </PendingList>
      <PendingList heading={m["overview.requestsHeading"]()}>
        {requests.map(({ teamId, name, relation }) => (
          <PendingTeam key={teamId} testID={`request-${relation.joinRequestId}`} name={name}>
            <RequestedActions joinRequestId={relation.joinRequestId} />
          </PendingTeam>
        ))}
      </PendingList>
      <ButtonLink href="/teams/new" label={m["teams.create"]()} />
      <ButtonLink href="/teams" label={m["teams.browse"]()} />
    </View>
  );
}

// A headed list of pending invites or requests, absent when there are none.
function PendingList({ heading, children }: { heading: string; children: ReactNode[] }) {
  if (children.length === 0) return null;

  return (
    <View className="gap-2">
      <Text accessibilityRole="header" className="font-sans font-semibold text-card-foreground">
        {heading}
      </Text>
      {children}
    </View>
  );
}

function PendingTeam({
  testID,
  name,
  children,
}: {
  testID: string;
  name: string;
  children: ReactNode;
}) {
  return (
    <View testID={testID} className="gap-2 rounded-lg border border-border p-3">
      <Text className="font-sans font-semibold text-card-foreground">{name}</Text>
      {children}
    </View>
  );
}

// What waits on the Captain: the join requests their Team has to answer.
// Mounted only for a Captain, since teams.requests refuses anyone else, and
// only in registration, the only time a request can still be accepted.
function NeedsYou({ teamId }: { teamId: Id<"teams"> }) {
  const pending = useQuery(api.teams.requests, { teamId });
  if (pending === undefined || pending.requests.length === 0) return null;

  return (
    <View className="gap-3 rounded-lg border border-border bg-card p-4">
      <Text accessibilityRole="header" className="font-sans font-semibold text-card-foreground">
        {m["home.needsYou"]()}
      </Text>
      <ButtonLink
        href="/team"
        label={m["home.pendingRequests"]({ count: pending.requests.length })}
      />
    </View>
  );
}

// What waits on a Player while the Competition is active: up to three open
// Entries still missing their Fulfilment, each opening Fulfil Participation.
// Mounted only with a live Team, since listForTeam refuses anyone without one.
function EntriesNeedingYou({ competition }: { competition: CompetitionRow }) {
  const page = useQuery(api.entries.listForTeam, {
    competitionId: competition._id,
    filter: "needsMe",
    limit: 3,
  });
  if (page === undefined || page.rows.length === 0) return null;

  return (
    <View testID="needs-you-entries" className="gap-3 rounded-lg border border-border bg-card p-4">
      <Text accessibilityRole="header" className="font-sans font-semibold text-card-foreground">
        {m["home.needsYou"]()}
      </Text>
      {page.rows.map((row) => {
        const when = formatInstant(row.occurredAt, competition.timezone);
        return (
          <Link
            key={row.entryId}
            href={{ pathname: "/entries/[entryId]/fulfil", params: { entryId: row.entryId } }}
            asChild
          >
            <Pressable
              testID={`needs-you-${row.entryId}`}
              accessibilityRole="link"
              accessibilityLabel={`${row.tierLabel}, ${when}`}
              className="gap-1 rounded-lg border border-border p-3"
            >
              <Text className="font-sans font-semibold text-card-foreground">{row.tierLabel}</Text>
              <Text className="font-sans text-body font-regular text-muted-foreground">{when}</Text>
            </Pressable>
          </Link>
        );
      })}
      <ButtonLink
        href={{ pathname: "/entries", params: { needsMe: "1" } }}
        label={m["entry.seeAll"]()}
      />
    </View>
  );
}

// On the phone the card opens My Team, not the Team screen. Its rank and total
// come from the Standings aggregate, so a ledger write updates them in place.
function TeamCard({ teamId, captain }: { teamId: Id<"teams">; captain: boolean }) {
  const team = useQuery(api.teams.get, { teamId });
  const points = useQuery(api.standings.forTeam, { teamId });

  return (
    <View testID="team-card" className="gap-3 rounded-lg border border-border bg-card p-4">
      {team === undefined || points === undefined ? (
        <Text
          accessibilityLiveRegion="polite"
          className="font-sans font-regular text-muted-foreground"
        >
          {m["common.loading"]()}
        </Text>
      ) : (
        <>
          <View className="gap-1">
            <Text className="font-sans font-semibold text-card-foreground">{team.name}</Text>
            <View className="flex-row gap-4">
              <Text className="font-sans font-regular text-muted-foreground">
                {m["teams.memberCount"]({ count: team.memberCount, max: team.teamSize.max })}
              </Text>
              <Text className="font-sans font-regular text-muted-foreground">
                {captain ? m["teams.role.captain"]() : m["teams.role.member"]()}
              </Text>
            </View>
            <TeamPoints rank={points.rank} total={points.total} onCard />
          </View>
          <ButtonLink href="/team" label={m["overview.teamCardLink"]()} />
        </>
      )}
    </View>
  );
}
