import { createFileRoute, Navigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { webLandingCompetition } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { CompetitionsHome } from "~/components/CompetitionsHome";
import { FullPageStatus, Provisioning, SignOutDeleted } from "~/components/session";
import { Shell } from "~/components/shell/Shell";
import { readRememberedCompetition } from "~/lib/rememberedCompetition";
import { useSession } from "~/lib/session";

// `all` is the switcher's "All competitions": the home, without the signed-in
// redirect. Always set, even to `undefined`, so a raw value never survives.
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { all?: true | undefined } => ({
    all: search["all"] === true ? true : undefined,
  }),
  component: Landing,
});

// The redirect is decided here rather than in `beforeLoad`, which can reach
// neither Clerk (hooks only) nor an authenticated Convex client. Nothing but a
// full-page status paints until it is known (docs/layouts/web.md section 5).
function Landing() {
  const session = useSession();
  const { all } = Route.useSearch();

  switch (session.state) {
    case "loading":
      return <FullPageStatus>{m["common.loading"]()}</FullPageStatus>;
    case "provisioning":
      return <Provisioning />;
    case "deleted":
      return <SignOutDeleted />;
    case "signedOut":
      return <Home />;
    case "signedIn":
      return all ? <Home /> : <SignedInLanding />;
  }
}

function Home() {
  const list = useQuery(api.competitions.listForViewer);
  return (
    <Shell>
      <CompetitionsHome list={list} />
    </Shell>
  );
}

// Subscribes only once signed in, so the first list it decides on is the
// authenticated one rather than the anonymous answer.
function SignedInLanding() {
  const list = useQuery(api.competitions.listForViewer);
  if (list === undefined) return <FullPageStatus>{m["common.loading"]()}</FullPageStatus>;

  const target = webLandingCompetition(list.competitions, readRememberedCompetition());
  if (target !== null)
    return <Navigate to="/c/$competitionId" params={{ competitionId: target }} replace />;

  return (
    <Shell>
      <CompetitionsHome list={list} />
    </Shell>
  );
}
