import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type MissionDraft, refusalCode, refusalMessage } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { MissionForm, missionValues } from "~/components/missions/MissionForm";
import { MissionReadOnlyNote, pendingText } from "~/components/missions/MissionParts";
import { LoadingView, NotFound } from "~/components/states";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { useCompetitionScope } from "~/lib/competitionScope";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/missions/$missionId")({
  component: ManageMission,
});

type Groups = FunctionReturnType<typeof api.missions.listForManage>;
type Row = Groups["draft"][number];
type Status = Row["status"];
type Action = "open" | "close" | "reopen" | "remove";

// The steps each status offers, in the order they show.
const ACTIONS: Record<Status, Action[]> = {
  draft: ["open", "remove"],
  open: ["close"],
  closed: ["reopen"],
};

/**
 * A refused Mission write as a sentence. `invalidTransition` means another
 * manager stepped or deleted the Mission since this page loaded.
 */
function missionRefusalText(error: unknown): string {
  return refusalCode(error) === "invalidTransition"
    ? m["mission.changedMeanwhile"]()
    : refusalMessage(error);
}

// One Mission's form and status steps, read from the manager's list so the
// page carries the same pending count. Every field stays editable, and every
// step available, until the Competition ends; then the page is read-only.
function ManageMission() {
  const { missionId } = Route.useParams();
  const { competition } = useCompetitionScope();
  const groups = useQuery(api.missions.listForManage, { competitionId: competition._id });
  const update = useMutation(api.missions.update);

  if (groups === undefined) return <LoadingView />;
  // Ids never cross Competitions: another one's Mission is not found here.
  const row = [...groups.draft, ...groups.open, ...groups.closed].find(
    (mission) => mission.missionId === missionId,
  );
  if (row === undefined) return <NotFound />;
  const ended = competition.status === "ended";

  const save = (draft: MissionDraft) =>
    update({ missionId: row.missionId, ...draft })
      .then(() => toast.success(m["mission.manage.saved"]()))
      .catch((error: unknown) => toast.error(missionRefusalText(error)));

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{row.title}</h1>
          <Badge variant={row.status === "open" ? "default" : "outline"}>
            {m[`mission.status.${row.status}`]()}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{pendingText(row.pendingClaims)}</p>
      </header>
      {ended && <MissionReadOnlyNote />}

      {!ended && <StatusSteps row={row} />}

      {/* Initialised from the row once, so another Mission starts it afresh. */}
      <MissionForm
        key={row.missionId}
        initial={missionValues(row, competition.timezone)}
        timeZone={competition.timezone}
        submitLabel={m["mission.manage.save"]()}
        onSubmit={save}
        readOnly={ended}
      />
    </div>
  );
}

// The dialog keeps the status it opened on and sends that as `from`, so a step
// another manager took meanwhile is refused rather than repeated.
type Confirming = { action: Action; from: Status; pendingClaims: number };

function StatusSteps({ row }: { row: Row }) {
  const { competitionId } = Route.useParams();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState<Confirming | null>(null);
  const steps = {
    open: useMutation(api.missions.open),
    close: useMutation(api.missions.close),
    reopen: useMutation(api.missions.reopen),
  };
  const remove = useMutation(api.missions.remove);

  const run = ({ action, from }: Confirming): Promise<unknown> => {
    const missionId = row.missionId as Id<"missions">;
    const write =
      action === "remove"
        ? remove({ missionId }).then(() => {
            toast.success(m["mission.manage.removed"]());
            return navigate({ to: "/c/$competitionId/manage/missions", params: { competitionId } });
          })
        : steps[action]({ missionId, from });
    // Refusals are worded for a Mission here, so ConfirmDialog never sees one.
    return write.catch((error: unknown) => toast.error(missionRefusalText(error)));
  };

  return (
    <section aria-labelledby="mission-status" className="flex flex-col gap-3">
      <h2 id="mission-status" className="font-heading text-lg font-semibold">
        {m["mission.manage.status"]()}
      </h2>
      <div className="flex flex-wrap gap-2">
        {ACTIONS[row.status].map((action) => (
          <Button
            key={action}
            variant={action === "remove" ? "destructive" : "default"}
            onClick={() =>
              setConfirming({ action, from: row.status, pendingClaims: row.pendingClaims })
            }
          >
            {m[`mission.manage.action.${action}`]()}
          </Button>
        ))}
      </div>
      {confirming !== null && (
        <ConfirmDialog
          open
          title={m[`mission.manage.confirmTitle.${confirming.action}`]()}
          body={confirmBody(confirming)}
          confirmLabel={m[`mission.manage.action.${confirming.action}`]()}
          onConfirm={() => run(confirming)}
          onClose={() => setConfirming(null)}
        />
      )}
    </section>
  );
}

function confirmBody({ action, pendingClaims }: Confirming): string {
  if (action !== "close") return m[`mission.manage.confirmBody.${action}`]();
  return pendingClaims === 0
    ? m["mission.manage.confirmBody.closeNonePending"]()
    : m["mission.manage.confirmBody.close"]({ count: pendingClaims });
}
