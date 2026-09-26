import { createFileRoute, redirect } from "@tanstack/react-router";

// Review has no page of its own: its Entries queue is where it opens. Only the
// params decide it, so it needs no Session and redirects before anything paints.
export const Route = createFileRoute("/c/$competitionId/_signedIn/review/")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/c/$competitionId/review/entries", params, replace: true });
  },
});
