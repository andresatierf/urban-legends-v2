import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { FilteredList } from "~/components/FilteredList";
import { ListRow, RowList, rowTitleLink } from "~/components/ListRow";
import { MissionFacts, MissionReadOnlyNote, pendingText } from "~/components/missions/MissionParts";
import { PageHeader } from "~/components/PageHeader";
import { EmptyState, LoadingView } from "~/components/states";
import { Badge } from "~/components/ui/badge";
import { buttonVariants } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";
import { statusBadge } from "~/lib/statusBadge";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/missions/")({
  component: ManageMissions,
});

type Groups = FunctionReturnType<typeof api.missions.listForManage>;
type Row = Groups["draft"][number];

const STATUSES = ["draft", "open", "closed"] as const;
type Show = "all" | (typeof STATUSES)[number];

// Every Mission, drafts included, as one flat list in the public order under a
// Show filter, each with how many claims wait for review. Once the Competition
// ends the list stays readable, but nothing new is authored.
function ManageMissions() {
  const { competition } = useCompetitionScope();
  const groups = useQuery(api.missions.listForManage, { competitionId: competition._id });
  const [show, setShow] = useState<Show>("all");
  const ended = competition.status === "ended";

  const create = !ended && (
    <Link
      to="/c/$competitionId/manage/missions/new"
      params={{ competitionId: competition._id }}
      className={buttonVariants()}
    >
      {m["mission.manage.new"]()}
    </Link>
  );
  const rows = (statuses: readonly Show[]) =>
    groups === undefined
      ? []
      : STATUSES.filter((s) => statuses.includes(s)).flatMap((s) => groups[s]);
  const shown = rows(show === "all" ? STATUSES : [show]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <PageHeader title={m["section.manageMissions"]()} action={create} />
      {ended && <MissionReadOnlyNote />}
      {groups === undefined ? (
        <LoadingView />
      ) : rows(STATUSES).length === 0 ? (
        <EmptyState sentence={m["mission.manage.none"]()} />
      ) : (
        <FilteredList
          label={m["mission.filter"]()}
          value={show}
          onChange={setShow}
          options={[
            { value: "all", label: m["mission.filter.all"]() },
            ...STATUSES.map((value) => ({ value, label: m[`mission.status.${value}`]() })),
          ]}
          everything="all"
          empty={m["mission.emptyFiltered"]()}
          clear={m["mission.showAll"]()}
          shown={shown.length}
        >
          <RowList label={m["section.manageMissions"]()}>
            {shown.map((row) => (
              <MissionRow key={row.missionId} row={row} timeZone={competition.timezone} />
            ))}
          </RowList>
        </FilteredList>
      )}
    </div>
  );
}

function MissionRow({ row, timeZone }: { row: Row; timeZone: string }) {
  const { competitionId } = Route.useParams();
  return (
    <ListRow
      title={
        <Link
          to="/c/$competitionId/manage/missions/$missionId"
          params={{ competitionId, missionId: row.missionId }}
          className={rowTitleLink}
        >
          {row.title}
        </Link>
      }
      // An open Mission shows no badge (docs/design/components.md#badge).
      status={row.status !== "open" && <Badge {...statusBadge("mission", row.status)} />}
      meta={
        <>
          <MissionFacts mission={row} timeZone={timeZone} />
          <span className={row.pendingClaims > 0 ? "font-semibold text-foreground" : undefined}>
            {pendingText(row.pendingClaims)}
          </span>
        </>
      }
    />
  );
}
