import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Tabs } from "expo-router";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { HeaderActions } from "../../../components/HeaderActions";
import { useThemeColors } from "../../../theme/colors";

// The selected Competition's sections. Keyed on it, so a switch starts every
// tab over from Home rather than carrying the last one's stacks across.
export default function CompetitionTabs() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });
  const colors = useThemeColors();

  // Until the viewer's membership is known, neither the player nor the
  // Spectator tabs show, so none flashes in and out.
  const membership = viewer !== undefined && "membership" in viewer ? viewer.membership : undefined;
  const playing = membership === "player" || membership === "captain";
  const spectating = membership === "spectator";

  // `options` must stay a plain object: expo-router ignores `href` inside an
  // options function, and the tab would silently stay visible.
  const tab = (title: string, testID: string, hidden = false) => ({
    title,
    href: hidden ? null : undefined,
    tabBarButtonTestID: testID,
    tabBarIcon: () => null,
    headerRight: () => <HeaderActions />,
  });

  return (
    <Tabs
      key={competition._id}
      screenOptions={{
        headerStyle: { backgroundColor: colors["--background"] },
        headerTintColor: colors["--foreground"],
        tabBarStyle: {
          backgroundColor: colors["--background"],
          borderTopColor: colors["--border"],
        },
        tabBarActiveTintColor: colors["--primary"],
        tabBarInactiveTintColor: colors["--muted-foreground"],
      }}
    >
      <Tabs.Screen name="index" options={tab(m["shell.tabHome"](), "tab-home")} />
      <Tabs.Screen name="entries" options={tab(m["shell.tabEntries"](), "tab-entries", !playing)} />
      <Tabs.Screen name="missions" options={tab(m["shell.tabMissions"](), "tab-missions")} />
      <Tabs.Screen name="team" options={tab(m["shell.tabMyTeam"](), "tab-team", !playing)} />
      <Tabs.Screen name="teams" options={tab(m["shell.tabTeams"](), "tab-teams", !spectating)} />
      <Tabs.Screen name="standings" options={tab(m["shell.tabStandings"](), "tab-standings")} />
    </Tabs>
  );
}
