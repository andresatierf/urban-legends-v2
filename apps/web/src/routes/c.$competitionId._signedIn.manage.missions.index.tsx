import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { MissionFacts, MissionReadOnlyNote, pendingText } from "~/components/missions/MissionParts";
import { EmptyState, LoadingView } from "~/components/states";
import { buttonVariants } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/missions/")({
  component: ManageMissions,
});

type Groups = FunctionReturnType<typeof api.missions.listForManage>;
type Row = Groups["draft"][number];

const GROUPS = ["draft", "open", "closed"] as const;

// Every Mission, drafts included, grouped by status in the public order, each
// with how many claims wait for review. Once the Competition ends the list stays
// readable, but nothing new is authored.
function ManageMissions() {
  const { competition } = useCompetitionScope();
  const groups = useQuery(api.missions.listForManage, { competitionId: competition._id });
  const ended = competition.status === "ended";

  if (groups === undefined) return <LoadingView />;
  const empty = GROUPS.every((status) => groups[status].length === 0);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {m["section.manageMissions"]()}
        </h1>
        {!ended && (
          <Link
            to="/c/$competitionId/manage/missions/new"
            params={{ competitionId: competition._id }}
            className={buttonVariants({ size: "lg" })}
          >
            {m["mission.manage.new"]()}
          </Link>
        )}
      </header>
      {ended && <MissionReadOnlyNote />}

      {empty ? (
        <EmptyState title={m["mission.emptyTitle"]()} body={m["mission.manage.emptyBody"]()} />
      ) : (
        GROUPS.filter((status) => groups[status].length > 0).map((status) => (
          <section
            key={status}
            aria-labelledby={`missions-${status}`}
            className="flex flex-col gap-2"
          >
            <h2 id={`missions-${status}`} className="font-heading text-lg font-semibold">
              {m[`mission.status.${status}`]()}
            </h2>
            <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
              {groups[status].map((row) => (
                <MissionRow key={row.missionId} row={row} timeZone={competition.timezone} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

function MissionRow({ row, timeZone }: { row: Row; timeZone: string }) {
  const { competitionId } = Route.useParams();
  return (
    <li>
      <Link
        to="/c/$competitionId/manage/missions/$missionId"
        params={{ competitionId, missionId: row.missionId }}
        className="flex flex-col gap-1 px-4 py-3 hover:bg-muted/50"
      >
        <span className="font-medium">{row.title}</span>
        <MissionFacts mission={row} timeZone={timeZone} />
        <span
          className={
            row.pendingClaims > 0 ? "text-sm font-medium" : "text-sm text-muted-foreground"
          }
        >
          {pendingText(row.pendingClaims)}
        </span>
      </Link>
    </li>
  );
}
