import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { useQuery } from "convex/react";
import { useCompetitionScope } from "~/lib/competitionScope";

/**
 * The Mission a route names, undefined while it loads and null when it belongs
 * to another Competition: Ids never cross Competitions, so another one's
 * Mission is not this one's.
 */
export function useScopedMission(missionId: string) {
  const { competition } = useCompetitionScope();
  const mission = useQuery(api.missions.get, { missionId: missionId as Id<"missions"> });
  if (mission === undefined) return undefined;
  return mission.competitionId === competition._id ? mission : null;
}
