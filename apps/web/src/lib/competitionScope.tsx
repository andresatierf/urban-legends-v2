import type { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { Grants, Membership } from "@urban-legends/domain";
import type { FunctionReturnType } from "convex/server";
import { createContext, useContext } from "react";

export type ScopedCompetition = NonNullable<FunctionReturnType<typeof api.competitions.get>>;

/**
 * The Competition `/c/:competitionId` found, with the caller's standing in it.
 * The layout provides it once; its sections and gating layouts read it.
 */
export type CompetitionScope = {
  competition: ScopedCompetition;
  grants: Grants;
  membership: Membership;
  teamId?: Id<"teams"> | undefined;
};

export const CompetitionScopeContext = createContext<CompetitionScope | null>(null);

export function useCompetitionScope(): CompetitionScope {
  const scope = useContext(CompetitionScopeContext);
  if (scope === null) throw new Error("useCompetitionScope must be used under /c/$competitionId.");
  return scope;
}
