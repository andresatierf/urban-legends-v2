import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";
import { sectionVisible } from "@urban-legends/domain";
import { useCompetitionScope } from "~/lib/competitionScope";

// Not the caller's section rather than forbidden: without a Team there is
// nothing to refuse, so they land on the Overview.
export const Route = createFileRoute("/c/$competitionId/_signedIn/entries")({
  component: EntriesGate,
});

function EntriesGate() {
  const { competition, grants } = useCompetitionScope();
  if (!sectionVisible("entries", grants, competition.status)) {
    return <Navigate to="/c/$competitionId" params={{ competitionId: competition._id }} replace />;
  }
  return <Outlet />;
}
