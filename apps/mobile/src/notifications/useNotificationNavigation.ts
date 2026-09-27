import { useRouter } from "expo-router";
import { useCallback } from "react";
import { useSelectedCompetition } from "../competition/SelectedCompetitionProvider";
import type { NotificationDestination } from "./href";

/**
 * Goes to a notification's destination: selects its Competition first when it
 * differs from the selected one (docs/layouts/mobile.md §5), then pushes the
 * href above the tabs. Inbox taps and push taps share it; marking the row read
 * is the caller's.
 *
 * No `withAnchor`: the (app) stack sets no anchor, so it would change nothing
 * but write `initial: false` into the target's params, beside `focus` or `invite`.
 */
export function useNotificationNavigation(): (destination: NotificationDestination) => void {
  const { competition, select } = useSelectedCompetition();
  const router = useRouter();

  return useCallback(
    ({ competitionId, href }: NotificationDestination) => {
      if (competitionId !== undefined && competitionId !== competition?._id) select(competitionId);
      router.push(href);
    },
    [competition, select, router],
  );
}
