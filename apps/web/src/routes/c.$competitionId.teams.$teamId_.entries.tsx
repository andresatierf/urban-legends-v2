import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { LEDGER_PAGE, LedgerList, LedgerRow } from "~/components/ledger/Ledger";
import { ListRow, RowList, RowSection, rowTitleLink } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { ShowMore } from "~/components/ShowMore";
import { EmptyState, LoadingView, NotFound, RouteError } from "~/components/states";
import { buttonVariants } from "~/components/ui/button";
import { TextLink } from "~/components/ui/text-link";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { useHeldPage } from "~/lib/heldPage";
import { refusalCode } from "~/lib/refusal";
import { useSession } from "~/lib/session";

/** How many approved Entries show at first, and how many more each "Show more" adds. */
const ENTRY_PAGE = 20;

// Public, beside the Team page rather than nested in it: the Team's approved
// Entries for anyone, signed out included, and, signed in, its Ledger rows.
export const Route = createFileRoute("/c/$competitionId/teams/$teamId_/entries")({
  component: TeamEntries,
  // A Team the caller may not see is not-found inside the shell, as on the Team page.
  errorComponent: (props) =>
    refusalCode(props.error) === "notFound" ? <NotFound /> : <RouteError {...props} />,
});

function TeamEntries() {
  const { teamId } = Route.useParams();
  const { competition } = useCompetitionScope();
  const team = useQuery(api.teams.get, { teamId: teamId as Id<"teams"> });
  const session = useSession();

  // Ids never cross Competitions: another one's Team is not this one's.
  if (team !== undefined && team.competitionId !== competition._id) return <NotFound />;
  const loaded = team !== undefined && session.state !== "loading";

  // One header tree in every state, so the route-focused h1 is never remounted.
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      {team !== undefined && (
        <TextLink
          to="/c/$competitionId/teams/$teamId"
          params={{ competitionId: competition._id, teamId: team.teamId }}
          className="self-start"
        >
          {team.name}
        </TextLink>
      )}
      <PageHeader title={team?.name ?? m["entry.approvedTitle"]()} />
      {!loaded ? (
        <LoadingView />
      ) : (
        <>
          <RowSection title={m["entry.approvedTitle"]()}>
            <ApprovedEntries teamId={team.teamId} timeZone={competition.timezone} />
          </RowSection>
          <section aria-labelledby="team-ledger" className="flex flex-col gap-3">
            <h2 id="team-ledger" className="text-title font-semibold">
              {m["ledger.title"]()}
            </h2>
            {session.state === "signedIn" ? (
              <TeamLedger teamId={team.teamId} timeZone={competition.timezone} />
            ) : (
              <SignInPrompt />
            )}
          </section>
        </>
      )}
    </div>
  );
}

// Show more raises the limit of one reactive query rather than paginating.
function TeamLedger({ teamId, timeZone }: { teamId: Id<"teams">; timeZone: string }) {
  const [limit, setLimit] = useState(LEDGER_PAGE);
  const page = useHeldPage(useQuery(api.ledger.listForTeam, { teamId, limit }), teamId);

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
  const page = useHeldPage(useQuery(api.entries.listApproved, { teamId, limit }), teamId);

  if (page === undefined) return <LoadingView />;
  if (page.rows.length === 0) return <EmptyState sentence={m["entry.approvedNone"]()} />;
  return (
    <ShowMore
      shown={page.rows.length}
      hasMore={page.hasMore}
      onShowMore={() => setLimit((current) => current + ENTRY_PAGE)}
    >
      <RowList label={m["entry.approvedTitle"]()}>
        {page.rows.map((row) => (
          <ApprovedEntry key={row.entryId} row={row} timeZone={timeZone} />
        ))}
      </RowList>
    </ShowMore>
  );
}

// The Tier label links to the Entry's detail, which sends a signed-out visitor to sign in.
function ApprovedEntry({ row, timeZone }: { row: ApprovedRow; timeZone: string }) {
  const { competitionId } = Route.useParams();
  return (
    <ListRow
      title={
        <Link
          to="/c/$competitionId/entries/$entryId"
          params={{ competitionId, entryId: row.entryId }}
          className={rowTitleLink}
        >
          {row.tierLabel}
        </Link>
      }
      meta={
        <>
          <time dateTime={new Date(row.occurredAt).toISOString()}>
            {formatInstant(row.occurredAt, timeZone)}
          </time>
          <span className="tabular-nums">{m["standings.points"]({ count: row.points })}</span>
          {row.roster.map((member) => (
            <UserIdentity key={member.userId} user={member.user} />
          ))}
        </>
      }
    />
  );
}

function SignInPrompt() {
  const href = useLocation({ select: (location) => location.href });
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg bg-muted px-4 py-3">
      <p className="text-body">{m["ledger.signInPrompt"]()}</p>
      <Link
        to="/sign-in"
        search={{ redirect: href }}
        className={buttonVariants({ variant: "outline" })}
      >
        {m["ledger.signIn"]()}
      </Link>
    </div>
  );
}
