import { createFileRoute, Outlet } from "@tanstack/react-router";
import { sectionVisible } from "@urban-legends/domain";
import { Forbidden } from "~/components/states";
import { useCompetitionScope } from "~/lib/competitionScope";

// Checked once for every page under it; the refusal stays inside the shell.
export const Route = createFileRoute("/c/$competitionId/_signedIn/review")({
  component: ReviewGate,
});

function ReviewGate() {
  const { competition, grants } = useCompetitionScope();
  return sectionVisible("review", grants, competition.status) ? <Outlet /> : <Forbidden />;
}
