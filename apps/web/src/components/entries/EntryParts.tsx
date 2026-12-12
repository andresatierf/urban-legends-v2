import { Navigate } from "@tanstack/react-router";
import { sectionVisible } from "@urban-legends/domain";
import type { ReactNode } from "react";
import { useCompetitionScope } from "~/lib/competitionScope";

// Not the caller's section rather than forbidden: without a Team there is
// nothing to refuse, so they land on the Overview. Covers the list and Record
// Entry only; an Entry's detail is gated by its own query.
export function PlayerOnly({ children }: { children: ReactNode }) {
  const { competition, grants } = useCompetitionScope();
  if (!sectionVisible("entries", grants, competition.status)) {
    return <Navigate to="/c/$competitionId" params={{ competitionId: competition._id }} replace />;
  }
  return children;
}
