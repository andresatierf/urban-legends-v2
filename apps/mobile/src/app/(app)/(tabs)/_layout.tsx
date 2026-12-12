import { api } from "@urban-legends/backend/api";
import type { Membership } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Tabs } from "expo-router";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { HeaderActions } from "../../../shell/HeaderActions";
import { useHeaderOptions } from "../../../shell/headerOptions";
import { MenuDrawer } from "../../../shell/MenuDrawer";
import { TabBar } from "../../../shell/TabBar";

type Viewer = FunctionReturnType<typeof api.users.viewer> | undefined;

// The sections the tab bar shows, by Membership; a hidden one's route stays
// reachable by link. Until the viewer's membership is known, neither the player
// nor the Spectator tabs show, so none flashes in and out.
const PLAYER_TABS = ["index", "entries", "missions", "team", "standings"];
const TABS: Record<Membership, string[]> = {
  player: PLAYER_TABS,
  captain: PLAYER_TABS,
  spectator: ["index", "missions", "teams", "standings"],
};
const UNKNOWN_TABS = ["index", "missions", "standings"];

function shownTabs(viewer: Viewer) {
  if (viewer === undefined || !("membership" in viewer)) return UNKNOWN_TABS;
  return TABS[viewer.membership];
}

// The selected Competition's sections. Keyed on it, so a switch starts every
// tab over from Home rather than carrying the last one's stacks across.
export default function CompetitionTabs() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const headerOptions = useHeaderOptions();
  const shown = shownTabs(viewer);

  return (
    <Tabs
      key={competition._id}
      tabBar={(props) => <TabBar {...props} shown={shown} />}
      screenOptions={{
        ...headerOptions,
        headerLeft: () => <MenuDrawer />,
        headerRight: () => <HeaderActions />,
      }}
    >
      <Tabs.Screen name="index" options={{ title: m["shell.tabHome"]() }} />
      <Tabs.Screen name="entries" options={{ title: m["shell.tabEntries"]() }} />
      <Tabs.Screen name="missions" options={{ title: m["shell.tabMissions"]() }} />
      <Tabs.Screen name="team" options={{ title: m["shell.tabMyTeam"]() }} />
      <Tabs.Screen name="teams" options={{ title: m["shell.tabTeams"]() }} />
      <Tabs.Screen name="standings" options={{ title: m["shell.tabStandings"]() }} />
    </Tabs>
  );
}
