import { createFileRoute, Outlet } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect } from "react";
import { Shell } from "~/components/shell/Shell";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import {
  type CompetitionScope,
  CompetitionScopeContext,
  type ScopedCompetition,
} from "~/lib/competitionScope";
import { writeRememberedCompetition } from "~/lib/rememberedCompetition";
import { useSession } from "~/lib/session";

// Hosts the shell for every section of one Competition, and remembers it for `/`.
export const Route = createFileRoute("/c/$competitionId")({
  component: CompetitionLayout,
  // Renders in this layout's Outlet, inside the shell.
  notFoundComponent: NotFound,
  // Replaces this layout, so it brings its own shell.
  errorComponent: (props) => (
    <Shell>
      <RouteError {...props} />
    </Shell>
  ),
});

function CompetitionLayout() {
  const { competitionId } = Route.useParams();
  const { competition, scope } = useScope(competitionId);

  // One Shell across every state, so switching Competition swaps the main
  // column without remounting the frame (and the switcher's open menu).
  return (
    <CompetitionScopeContext.Provider value={scope}>
      <Shell competition={scope?.competition} grants={scope?.grants}>
        {competition === null ? <NotFound /> : scope === null ? <LoadingView /> : <Outlet />}
      </Shell>
    </CompetitionScopeContext.Provider>
  );
}

// The Competition (`null` when not found, `undefined` while loading) and the
// caller's scope in it, remembering it for `/` once found.
function useScope(competitionId: string) {
  const session = useSession();

  // Asked once the Session settles, so a draft's manager never sees the
  // anonymous not-found on the way. `get` takes any string, so a garbage segment
  // is null; `viewer` validates its id, so it only ever gets the found one's.
  const settled = session.state === "signedIn" || session.state === "signedOut";
  const competition = useQuery(api.competitions.get, settled ? { competitionId } : "skip");
  const viewer = useQuery(
    api.users.viewer,
    session.state === "signedIn" && competition ? { competitionId: competition._id } : "skip",
  );

  // Never on not-found, so a stale or foreign id cannot replace the remembered one.
  const foundId = competition?._id;
  useEffect(() => {
    if (foundId !== undefined) writeRememberedCompetition(foundId);
  }, [foundId]);

  return { competition, scope: scopeOf(competition, viewer, session.state === "signedIn") };
}

// The found Competition with the caller's standing in it, or null while either
// is still loading. Signed out is a Spectator; signed in waits for `viewer`.
function scopeOf(
  competition: ScopedCompetition | null | undefined,
  viewer: FunctionReturnType<typeof api.users.viewer> | undefined,
  signedIn: boolean,
): CompetitionScope | null {
  if (competition == null) return null;
  if (viewer !== undefined && viewer.session === "signedIn" && "membership" in viewer) {
    return {
      competition,
      grants: viewer.grants,
      membership: viewer.membership,
      teamId: viewer.teamId,
    };
  }
  if (signedIn) return null;
  return { competition, grants: { systemRoles: [] }, membership: "spectator" };
}
