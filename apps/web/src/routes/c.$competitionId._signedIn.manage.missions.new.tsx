import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { MissionDraft } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { MissionForm, NEW_MISSION } from "~/components/missions/MissionForm";
import { MissionReadOnlyNote } from "~/components/missions/MissionParts";
import { PageHeader } from "~/components/PageHeader";
import { useCompetitionScope } from "~/lib/competitionScope";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/missions/new")({
  component: NewMission,
});

// A new Mission is a draft that Teams don't see; creating one lands on its page,
// where it is opened.
function NewMission() {
  const { competition } = useCompetitionScope();
  const create = useMutation(api.missions.create);
  const navigate = useNavigate();

  const submit = (draft: MissionDraft) =>
    create({ competitionId: competition._id, ...draft }).then((missionId) => {
      toast.success(m["mission.manage.created"]());
      return navigate({
        to: "/c/$competitionId/manage/missions/$missionId",
        params: { competitionId: competition._id, missionId },
      });
    });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <PageHeader title={m["mission.manage.new"]()} />
      {competition.status === "ended" ? (
        <MissionReadOnlyNote />
      ) : (
        <MissionForm
          initial={NEW_MISSION}
          timeZone={competition.timezone}
          submitLabel={m["mission.manage.create"]()}
          onSubmit={submit}
          cancel={{
            to: "/c/$competitionId/manage/missions",
            params: { competitionId: competition._id },
          }}
        />
      )}
    </div>
  );
}
