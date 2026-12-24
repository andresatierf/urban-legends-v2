import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "@urban-legends/backend/api";
import { mobileDefaultCompetition } from "@urban-legends/domain";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useNavigation, useRouter } from "expo-router";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { Loading } from "../components/Loading";
import { useTelemetry } from "../telemetry/TelemetryProvider";
import { readRememberedCompetition, REMEMBERED_COMPETITION_KEY } from "./remembered";

export type CompetitionRow = FunctionReturnType<
  typeof api.competitions.listForViewer
>["competitions"][number];

type SelectedCompetitionValue = {
  /** The Competition the shell shows, or null when none is open to the User. */
  competition: CompetitionRow | null;
  /** Every Competition the User may see, newest first, drafts included. */
  competitions: CompetitionRow[];
  /** Remembers `competitionId`; `useSwitchCompetition` also returns the shell to its Home. */
  select: (competitionId: string) => void;
};

const SelectedCompetitionContext = createContext<SelectedCompetitionValue | null>(null);

// `undefined` until the stored id has been read; `null` when there is none.
type Remembered = string | null | undefined;

/**
 * The mobile shell's selected Competition. Only the User's explicit choice is
 * remembered; the selection itself is derived from it and the live list on
 * every render, so a remembered Competition that stops being visible falls back
 * to the default without anything stale left in storage.
 */
export function SelectedCompetitionProvider({ children }: { children: ReactNode }) {
  const list = useQuery(api.competitions.listForViewer, {});
  const [remembered, setRemembered] = useState<Remembered>(undefined);

  useEffect(() => {
    let current = true;
    void readRememberedCompetition(AsyncStorage).then((stored) => {
      // A choice made while the read was in flight wins over what was stored.
      if (current) setRemembered((chosen) => (chosen === undefined ? stored : chosen));
    });
    return () => {
      current = false;
    };
  }, []);

  const select = useCallback((competitionId: string) => {
    setRemembered(competitionId);
    AsyncStorage.setItem(REMEMBERED_COMPETITION_KEY, competitionId).catch(() => {
      // Storage unavailable: the choice holds until the app restarts.
    });
  }, []);

  if (list === undefined || remembered === undefined) return <Loading />;

  const { competitions } = list;
  const selectedId = mobileDefaultCompetition(competitions, remembered);
  const competition = competitions.find((row) => row._id === selectedId) ?? null;

  return (
    <SelectedCompetitionContext.Provider value={{ competition, competitions, select }}>
      <CompetitionTelemetry competitionId={competition?._id} />
      {children}
    </SelectedCompetitionContext.Provider>
  );
}

// Tells telemetry which Competition the shell shows. Rendered before the screens, so its effect runs first
// and whatever they send already names it. Unmounting clears nothing: the (app) error boundary replaces the
// shell and then reports, and the report has to name the Competition. Signing out clears it (`reset`).
function CompetitionTelemetry({ competitionId }: { competitionId: string | undefined }) {
  const telemetry = useTelemetry();
  useEffect(() => telemetry.setCompetition(competitionId), [telemetry, competitionId]);
  return null;
}

export function useSelectedCompetition(): SelectedCompetitionValue {
  const value = useContext(SelectedCompetitionContext);
  if (value === null)
    throw new Error("useSelectedCompetition must be used inside <SelectedCompetitionProvider>");
  return value;
}

/** The selected Competition, for screens that only render while one is selected. */
export function useCompetition(): CompetitionRow {
  const { competition } = useSelectedCompetition();
  if (competition === null)
    throw new Error("useCompetition must be used while a Competition is selected");
  return competition;
}

/**
 * Selects a Competition from a screen pushed on the (app) stack, and leaves the
 * stack holding only the tabs, on Home, with nothing to go back to.
 */
export function useSwitchCompetition(): (competitionId: string) => void {
  const { select } = useSelectedCompetition();
  const navigation = useNavigation();
  const router = useRouter();

  return useCallback(
    (competitionId: string) => {
      if (navigation.getState()?.routes[0]?.name === "no-competition") {
        // Pop down to No competition open now, while the stack still accepts
        // it: the selection's render then drops it, and a stack left with no
        // valid screen starts over on the tabs' Home. Popping after that render
        // would leave Profile, if it was pushed on top, under Home.
        navigation.dispatch({ type: "POP_TO_TOP" });
      } else {
        // Queued until after the render. Pops back to the tabs and moves them
        // to Home, or replaces this screen with them when it is the only one
        // (opened straight from a link).
        router.dismissTo("/");
      }
      select(competitionId);
    },
    [navigation, router, select],
  );
}
