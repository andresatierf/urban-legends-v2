import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { EvidenceViewer, type Viewing } from "~/components/entries/EvidenceViewer";
import { ListRow, rowTitleLink } from "~/components/ListRow";
import { ClaimReviewActions } from "~/components/missions/ClaimReviewActions";
import { EvidenceList } from "~/components/review/EvidenceList";
import {
  type Decided,
  Facts,
  itemHeading,
  ReviewQueue,
  RowMeta,
  RowTitle,
} from "~/components/review/ReviewQueue";
import { LoadingView } from "~/components/states";
import { TextLink } from "~/components/ui/text-link";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { useHeldPage } from "~/lib/heldPage";

type Search = { claim?: string | undefined };

export const Route = createFileRoute("/c/$competitionId/_signedIn/review/claims")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    claim: typeof search.claim === "string" ? search.claim : undefined,
  }),
  component: ClaimQueue,
});

const PAGE = 20;

type Page = FunctionReturnType<typeof api.missionClaims.reviewQueue>;
type Row = Page["rows"][number];
type Claim = FunctionReturnType<typeof api.missionClaims.get>;

// The Competition's pending MissionClaims, oldest made first, without the
// viewer's own Team (an Admin sees every one). Show more raises the limit of
// one live query, as the Entries queue does.
function ClaimQueue() {
  const { competition } = useCompetitionScope();
  const { competitionId } = Route.useParams();
  const { claim } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [limit, setLimit] = useState(PAGE);
  // "Waiting 2 hr" is read against when the page opened.
  const [now] = useState(Date.now);
  const page = useHeldPage(
    useQuery(api.missionClaims.reviewQueue, { competitionId: competition._id, limit }),
    competition._id,
  );

  return (
    <ReviewQueue
      title={m["review.claimsTitle"]()}
      label={m["missionClaim.reviewQueue"]()}
      empty={{ title: m["review.emptyTitle"](), body: m["missionClaim.reviewQueueEmpty"]() }}
      page={page}
      onShowMore={() => setLimit((l) => l + PAGE)}
      idOf={(row) => row.claimId}
      subjectOf={(row) => `${row.team.name} · ${row.missionTitle}`}
      selected={claim}
      open={(id) => void navigate({ search: { claim: id }, replace: true })}
      back={
        <TextLink
          to="/c/$competitionId/review/claims"
          params={{ competitionId }}
          className="self-start"
        >
          {m["review.backToQueue"]()}
        </TextLink>
      }
      row={(row, current) => (
        <ListRow
          key={row.claimId}
          title={
            <Link
              to="/c/$competitionId/review/claims"
              params={{ competitionId }}
              search={{ claim: row.claimId }}
              aria-current={current ? "page" : undefined}
              className={rowTitleLink}
            >
              <RowTitle subject={[row.team.name, row.missionTitle]} points={row.points} />
            </Link>
          }
          meta={<RowMeta waitingSince={row.createdAt} now={now} evidence={row.evidenceCount} />}
        />
      )}
      item={(row, decided) => <ClaimItem row={row} decided={decided} />}
    />
  );
}

// The shown claim: its heading and Team from the queue row right away, then
// its Evidence, facts and ClaimReviewActions once `missionClaims.get` reads it.
function ClaimItem({ row, decided }: { row: Row; decided: Decided }) {
  const claim = useQuery(api.missionClaims.get, { claimId: row.claimId as Id<"missionClaims"> });
  const [viewing, setViewing] = useState<Viewing | null>(null);

  return (
    <section aria-labelledby={itemHeading.id} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 {...itemHeading} className="text-title font-semibold">
          {row.missionTitle}
        </h2>
        <p className="text-body text-muted-foreground">{row.team.name}</p>
        {claim?.note !== undefined && <p>{claim.note}</p>}
      </div>
      {claim === undefined ? (
        <LoadingView />
      ) : (
        <>
          <EvidenceList
            items={(claim.evidence ?? []).map(({ evidenceId }, i) => ({
              evidenceId,
              label: m["missionClaim.evidenceItem"]({ index: i + 1 }),
              title: m["missionClaim.evidence"](),
            }))}
            onOpen={setViewing}
          />
          <ClaimFacts claim={claim} />
          <ClaimReviewActions claim={claim} onDecided={decided} keyed />
          <EvidenceViewer viewing={viewing} onClose={() => setViewing(null)} />
        </>
      )}
    </section>
  );
}

// The Team is under the heading, and what approving awards above the actions.
function ClaimFacts({ claim }: { claim: Claim }) {
  const { competitionId } = Route.useParams();
  const linked = claim.linkedEntries;
  return (
    <Facts
      items={[
        [
          m["review.factMission"](),
          <TextLink
            key="mission"
            to="/c/$competitionId/missions/$missionId"
            params={{ competitionId, missionId: claim.missionId }}
          >
            {claim.missionTitle}
          </TextLink>,
        ],
        [m["review.factClaimed"](), formatInstant(claim.createdAt, claim.timezone)],
        [
          m["review.factLinked"](),
          linked.length === 0 ? (
            m["review.noLinked"]()
          ) : (
            <ul className="flex flex-col gap-1">
              {linked.map((entry) => (
                <li key={entry.entryId}>
                  <TextLink
                    to="/c/$competitionId/entries/$entryId"
                    params={{ competitionId, entryId: entry.entryId }}
                  >
                    {entry.tierLabel}
                  </TextLink>{" "}
                  <span className="text-muted-foreground">
                    {formatInstant(entry.occurredAt, claim.timezone)}
                  </span>
                </li>
              ))}
            </ul>
          ),
        ],
      ]}
    />
  );
}
