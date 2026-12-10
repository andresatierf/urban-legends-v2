import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { Membership } from "@urban-legends/domain";
import { useQuery } from "convex/react";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useRef } from "react";
import { ScrollView } from "react-native";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { membershipIn, teamIdIn } from "../../../competition/standing";
import { LoadingView } from "../../../components/LoadingView";
import { CaptainJoinRequests } from "../../../teams/CaptainJoinRequests";
import { MemberActions, MyTeamFooter } from "../../../teams/RosterActions";
import { answersJoinRequests } from "../../../teams/roster";
import { TeamDetails } from "../../../teams/TeamDetails";
import { TeamLedger } from "../../../teams/TeamLedger";

// The viewer's own Team, with its roster actions. The tab shows only for a
// Player or Captain; once the viewer has no Team (they left, disbanded it, or
// were removed or had it deleted from elsewhere) the tab, while focused,
// replaces itself with Home. The Team is read by TeamDetails alone, and only
// once the viewer names it: a read here could reach a deleted Team's notFound
// before the viewer's own update does. The Captain answers join requests and
// sends invites here while registration is open, the only time either lands.
// The Team's Ledger closes the screen; `?focus=ledger`, where an
// adjustmentPosted tap lands, scrolls to it once, when it is first laid out.
export default function MyTeam() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });

  if (viewer === undefined) return <LoadingView />;
  const teamId = teamIdIn(viewer);
  const membership = membershipIn(viewer);
  if (teamId === undefined || membership === undefined) return <Redirect href="/" />;
  return <OwnTeam teamId={teamId} membership={membership} />;
}

function OwnTeam({ teamId, membership }: { teamId: Id<"teams">; membership: Membership }) {
  const competition = useCompetition();
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const { scrollRef, onLedgerLayout } = useScrollOnceTo(focus === "ledger");

  return (
    <ScrollView
      ref={scrollRef}
      className="flex-1 bg-background"
      contentContainerClassName="grow gap-6 p-6"
    >
      <TeamDetails
        teamId={teamId}
        memberActions={(member, team) => (
          <MemberActions member={member} team={team} membership={membership} />
        )}
      >
        {(team) => <MyTeamFooter team={team} membership={membership} />}
      </TeamDetails>
      {answersJoinRequests(membership, competition.status) && (
        <CaptainJoinRequests teamId={teamId} />
      )}
      <TeamLedger teamId={teamId} onLayout={onLedgerLayout} />
    </ScrollView>
  );
}

// Scrolled once per focus: a later layout (Show more, a new row, a roster
// change) must not yank the viewer back. Leaving the focus re-arms it.
function useScrollOnceTo(focused: boolean) {
  const scrollRef = useRef<ScrollView>(null);
  const scrolled = useRef(false);
  if (!focused) scrolled.current = false;

  const scrollOnce = (y: number) => {
    if (scrolled.current) return;
    scrolled.current = true;
    scrollRef.current?.scrollTo({ y, animated: true });
  };
  return { scrollRef, onLedgerLayout: focused ? scrollOnce : undefined };
}
