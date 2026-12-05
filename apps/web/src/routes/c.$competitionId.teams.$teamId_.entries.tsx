import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { LEDGER_PAGE, LedgerList, LedgerRow, useLastPage } from "~/components/ledger/Ledger";
import { EmptyState, LoadingView, NotFound, RouteError } from "~/components/states";
import { Button, buttonVariants } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { refusalCode } from "~/lib/refusal";
import { useSession } from "~/lib/session";

/** How many approved Entries show at first, and how many more each "Show more" adds. */
const ENTRY_PAGE = 20;

// Public, beside the Team page rather than nested in it: the Team's approved
// Entries for anyone, signed out included, and, signed in, its Ledger rows.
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
      <section aria-labelledby="team-approved-entries" className="flex flex-col gap-3">
        <h2 id="team-approved-entries" className="font-heading text-lg font-semibold">
          {m["entries.approvedTitle"]()}
        </h2>
        <ApprovedEntries teamId={team.teamId} timeZone={competition.timezone} />
      </section>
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

type ApprovedRow = FunctionReturnType<typeof api.entries.listApproved>["rows"][number];

// Newest first, Show more raising the limit as the Ledger below does. No
// Evidence: approved Entries are public, their photos are not.
function ApprovedEntries({ teamId, timeZone }: { teamId: Id<"teams">; timeZone: string }) {
  const [limit, setLimit] = useState(ENTRY_PAGE);
  const page = useLastPage(useQuery(api.entries.listApproved, { teamId, limit }), teamId);

  if (page === undefined) return <LoadingView />;
  if (page.rows.length === 0) {
    return <EmptyState title={m["entries.approvedEmptyTitle"]()} body={m["entries.approvedEmptyBody"]()} />;
  }
  return (
    <>
      <ul aria-label={m["entries.approvedTitle"]()} className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
        {page.rows.map((row) => (
          <ApprovedEntry key={row.entryId} row={row} timeZone={timeZone} />
        ))}
      </ul>
      {page.hasMore && (
        <div>
          <Button variant="outline" onClick={() => setLimit((current) => current + ENTRY_PAGE)}>
            {m["entries.showMore"]()}
          </Button>
        </div>
      )}
    </>
  );
}

// The Tier label links to the Entry's detail, which sends a signed-out visitor to sign in.
function ApprovedEntry({ row, timeZone }: { row: ApprovedRow; timeZone: string }) {
  const { competitionId } = Route.useParams();
  return (
    <li aria-label={row.tierLabel} className="flex flex-col gap-2 px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Link
          to="/c/$competitionId/entries/$entryId"
          params={{ competitionId, entryId: row.entryId }}
          className="font-medium underline-offset-4 hover:underline"
        >
          {row.tierLabel}
        </Link>
        <span className="text-sm tabular-nums">{m["standings.points"]({ count: row.points })}</span>
        <time dateTime={new Date(row.occurredAt).toISOString()} className="ml-auto text-sm text-muted-foreground">
          {formatInstant(row.occurredAt, timeZone)}
        </time>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {row.roster.map((member) => (
          <li key={member.userId}>
            <UserIdentity user={member.user} />
          </li>
        ))}
      </ul>
    </li>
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
