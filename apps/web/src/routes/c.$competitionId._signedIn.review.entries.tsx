import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { EvidenceViewer, type Viewing } from "~/components/entries/EvidenceViewer";
import { ReviewActions } from "~/components/entries/ReviewActions";
import { ListRow } from "~/components/ListRow";
import {
  type Decided,
  Facts,
  itemHeading,
  queueRowLink,
  ReviewQueue,
} from "~/components/review/ReviewQueue";
import { EvidenceList } from "~/components/review/EvidenceList";
import { LoadingView } from "~/components/states";
import { TextLink } from "~/components/ui/text-link";
import { userName } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";
import { useHeldPage } from "~/lib/heldPage";

type Search = { entry?: string | undefined };

export const Route = createFileRoute("/c/$competitionId/_signedIn/review/entries")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    entry: typeof search.entry === "string" ? search.entry : undefined,
  }),
  component: EntryQueue,
});

const PAGE = 20;

type Page = FunctionReturnType<typeof api.entries.reviewQueue>;
type Row = Page["rows"][number];

// The Competition's pending Entries, oldest recorded first, without the
// viewer's own Team (an Admin sees every one). Show more raises the limit of
// one live query, as the Entries list does.
function EntryQueue() {
  const { competition } = useCompetitionScope();
  const { competitionId } = Route.useParams();
  const { entry } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [limit, setLimit] = useState(PAGE);
  const page = useHeldPage(
    useQuery(api.entries.reviewQueue, { competitionId: competition._id, limit }),
    competition._id,
  );
  const timeZone = competition.timezone;

  return (
    <ReviewQueue
      title={m["review.entriesTitle"]()}
      meta={<span>{m["competition.timesIn"]({ timezone: timeZone })}</span>}
      label={m["review.queueLabel"]()}
      empty={{ title: m["review.emptyTitle"](), body: m["review.emptyBody"]() }}
      page={page}
      onShowMore={() => setLimit((l) => l + PAGE)}
      idOf={(row) => row.entryId}
      selected={entry}
      open={(id) => void navigate({ search: { entry: id }, replace: true })}
      back={
        <TextLink
          to="/c/$competitionId/review/entries"
          params={{ competitionId }}
          className="self-start"
        >
          {m["review.backToQueue"]()}
        </TextLink>
      }
      row={(row, current) => (
        <ListRow
          key={row.entryId}
          title={
            <Link
              to="/c/$competitionId/review/entries"
              params={{ competitionId }}
              search={{ entry: row.entryId }}
              aria-current={current ? "page" : undefined}
              className={queueRowLink}
            >
              {row.tierLabel}
            </Link>
          }
          meta={
            <>
              <span>{row.team.name}</span>
              <time dateTime={new Date(row.occurredAt).toISOString()}>
                {formatInstant(row.occurredAt, timeZone)}
              </time>
              <span>{m["review.rosterSize"]({ count: row.rosterSize })}</span>
              <span>{m["review.evidenceCount"]({ count: row.evidenceCount })}</span>
            </>
          }
        />
      )}
      item={(row, decided) => <EntryItem row={row} decided={decided} />}
    />
  );
}

// The shown Entry: its heading and line from the queue row right away, then
// its Evidence, facts and ReviewActions once `entries.get` reads it.
function EntryItem({ row, decided }: { row: Row; decided: Decided }) {
  const entry = useQuery(api.entries.get, { entryId: row.entryId as Id<"entries"> });
  const [viewing, setViewing] = useState<Viewing | null>(null);

  return (
    <section aria-labelledby={itemHeading.id} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 {...itemHeading} className="text-title font-semibold">
          {row.tierLabel}
        </h2>
        <p className="text-body text-muted-foreground">
          {row.team.name} · {formatInstant(row.occurredAt, entry?.timezone ?? "UTC")}
        </p>
        {entry?.description !== undefined && <p>{entry.description}</p>}
      </div>
      {entry === undefined ? (
        <LoadingView />
      ) : (
        <>
          <EvidenceList
            items={entry.participations.flatMap((p) => {
              const name = userName(p.user);
              return (p.evidenceIds ?? []).map((evidenceId, i) => ({
                evidenceId,
                label: m["entry.evidenceItem"]({ index: i + 1, name }),
                title: m["entry.evidenceFrom"]({ name }),
              }));
            })}
            onOpen={setViewing}
          />
          <Facts
            items={[
              [m["review.factTeam"](), row.team.name],
              [m["entry.tier"](), entry.tierLabel],
              [m["entry.roster"](), entry.participations.map((p) => userName(p.user)).join(", ")],
              [
                m["review.factAward"](),
                entry.preview === undefined ? (
                  "—"
                ) : (
                  <span className="tabular-nums">
                    {m["mission.points"]({ count: entry.preview.points })}
                  </span>
                ),
              ],
            ]}
          />
          <ReviewActions entry={entry} onDecided={decided} />
          <EvidenceViewer viewing={viewing} onClose={() => setViewing(null)} />
        </>
      )}
    </section>
  );
}
