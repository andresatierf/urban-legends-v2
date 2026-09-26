import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "@urban-legends/backend/api";
import { mobileDefaultCompetition } from "@urban-legends/domain";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRouter } from "expo-router";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { LoadingView } from "../components/LoadingView";
import { readRememberedCompetition, REMEMBERED_COMPETITION_KEY } from "./remembered";

export type CompetitionRow = FunctionReturnType<typeof api.competitions.listForViewer>["competitions"][number];

type SelectedCompetitionValue = {
  /** The Competition the shell shows, or null when none is open to the User. */
  competition: CompetitionRow | null;
  /** Every Competition the User may see, newest first, drafts included. */
  competitions: CompetitionRow[];
  /** Remembers `competitionId` and returns the shell to its Home. */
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
  const router = useRouter();
  const list = useQuery(api.competitions.listForViewer, {});
  const [remembered, setRemembered] = useState<Remembered>(undefined);

  useEffect(() => {
    let current = true;
    readRememberedCompetition(AsyncStorage).then((stored) => {
      // A choice made while the read was in flight wins over what was stored.
      if (current) setRemembered((chosen) => (chosen === undefined ? stored : chosen));
    });
    return () => {
      current = false;
    };
  }, []);

  const select = useCallback(
    (competitionId: string) => {
      setRemembered(competitionId);
      AsyncStorage.setItem(REMEMBERED_COMPETITION_KEY, competitionId).catch(() => {
        // Storage unavailable: the choice holds until the app restarts.
      });
      // Queued, so it resolves after this render has flipped the (app) guards:
      // it pops back to the tabs when they are in the history and replaces the
      // top screen with them when they are not (from No competition open), where
      // `dismissAll()` would find nothing left to pop.
      router.dismissTo("/");
    },
    [router],
  );

  if (list === undefined || remembered === undefined) return <LoadingView />;

  const { competitions } = list;
  const selectedId = mobileDefaultCompetition(competitions, remembered);
  const competition = competitions.find((row) => row._id === selectedId) ?? null;

  return (
    <SelectedCompetitionContext.Provider value={{ competition, competitions, select }}>
      {children}
    </SelectedCompetitionContext.Provider>
  );
}

export function useSelectedCompetition(): SelectedCompetitionValue {
  const value = useContext(SelectedCompetitionContext);
  if (value === null) throw new Error("useSelectedCompetition must be used inside <SelectedCompetitionProvider>");
  return value;
}

/** The selected Competition, for screens that only render while one is selected. */
export function useCompetition(): CompetitionRow {
  const { competition } = useSelectedCompetition();
  if (competition === null) throw new Error("useCompetition must be used while a Competition is selected");
  return competition;
}
