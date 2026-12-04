import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { useState } from "react";
import { LEDGER_PAGE, LedgerList, LedgerRow, useLastPage } from "~/components/ledger/Ledger";
import { LoadingView, NotFound, RouteError } from "~/components/states";
import { buttonVariants } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";
import { refusalCode } from "~/lib/refusal";
import { useSession } from "~/lib/session";

// Public, beside the Team page rather than nested in it: the Team's approved
// Entries (Spec: Entries adds them above) and, signed in, its Ledger rows.
export const Route = createFileRoute("/c/$competitionId/teams/$teamId_/entries")({
  component: TeamEntries,
  // A Team the caller may not see is not-found inside the shell, as on the Team page.
  errorComponent: (props) => (refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />),
});

function TeamEntries() {
  const { teamId } = Route.useParams();
  const { competition } = useCompetitionScope();
  const team = useQuery(api.teams.get, { teamId: teamId as Id<"teams"> });
  const session = useSession();

  if (team === undefined || session.state === "loading") return <LoadingView />;
  // Ids never cross Competitions: another one's Team is not this one's.
  if (team.competitionId !== competition._id) return <NotFound />;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">{team.name}</h1>
      <section aria-labelledby="team-ledger" className="flex flex-col gap-3">
        <h2 id="team-ledger" className="font-heading text-lg font-semibold">
          {m["ledger.title"]()}
        </h2>
        {session.state === "signedIn" ? (
          <TeamLedger teamId={team.teamId} timeZone={competition.timezone} />
        ) : (
          <SignInPrompt />
        )}
      </section>
    </div>
  );
}

// Show more raises the limit of one reactive query rather than paginating.
function TeamLedger({ teamId, timeZone }: { teamId: Id<"teams">; timeZone: string }) {
  const [limit, setLimit] = useState(LEDGER_PAGE);
  const page = useLastPage(useQuery(api.ledger.listForTeam, { teamId, limit }), teamId);

  if (page === undefined) return <LoadingView />;
  return (
    <LedgerList
      page={page}
      onShowMore={() => setLimit((current) => current + LEDGER_PAGE)}
      renderRow={(row) => <LedgerRow key={row.ledgerId} row={row} timeZone={timeZone} />}
    />
  );
}

function SignInPrompt() {
  const href = useLocation({ select: (location) => location.href });
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg bg-muted px-4 py-3">
      <p className="text-sm">{m["ledger.signInPrompt"]()}</p>
      <Link to="/sign-in" search={{ redirect: href }} className={buttonVariants({ variant: "outline" })}>
        {m["ledger.signIn"]()}
      </Link>
    </div>
  );
}
