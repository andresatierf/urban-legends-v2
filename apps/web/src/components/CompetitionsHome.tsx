import { Link } from "@tanstack/react-router";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { EmptyState, LoadingView } from "~/components/states";
import { buttonVariants } from "~/components/ui/button";
import { type CompetitionList, competitionGroups } from "~/lib/competitionGroups";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";

/** The Competitions home: the caller's visible Competitions, grouped by status. */
export function CompetitionsHome({ list }: { list: CompetitionList | undefined }) {
  if (list === undefined) return <LoadingView />;
  const groups = competitionGroups(list.competitions);

  return (
    <div
      data-testid="competitions-home"
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-heading font-semibold tracking-tight">
          {m["competition.listTitle"]()}
        </h1>
        {can({ systemRoles: list.systemRoles }, "createCompetition") && (
          <Link to="/competitions/new" className={buttonVariants()}>
            {m["page.newCompetition"]()}
          </Link>
        )}
      </div>
      {groups.length === 0 ? (
        <EmptyState
          title={m["competition.emptyTitle"]()}
          body={m["competition.emptyDescription"]()}
        />
      ) : (
        groups.map((group) => (
          <section
            key={group.key}
            aria-labelledby={`home-${group.key}`}
            className="flex flex-col gap-2"
          >
            <h2 id={`home-${group.key}`} className="text-title font-semibold">
              {group.label}
            </h2>
            <ul className="flex flex-col divide-y rounded-lg ring-1 ring-foreground/10">
              {group.rows.map((row) => (
                <li key={row._id}>
                  <Link
                    to="/c/$competitionId"
                    params={{ competitionId: row._id }}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted"
                  >
                    <span className="truncate font-semibold">{row.name}</span>
                    <Badge {...statusBadge("competition", row.status)} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
