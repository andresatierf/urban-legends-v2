import { createFileRoute } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import { SectionPlaceholder } from "~/components/states";

// Public, beside the Team page rather than nested in it: the Team's approved
// Entries and, signed in, its Ledger rows.
export const Route = createFileRoute("/c/$competitionId/teams/$teamId_/entries")({
  component: () => <SectionPlaceholder title={m["section.entries"]()} />,
});
