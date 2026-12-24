import { useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { ADJUSTMENT_REASON_MAX, can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { LinkedEntriesPicker } from "~/components/missions/LinkedEntriesPicker";
import { Button } from "~/components/ui/button";
import { Dialog, DialogActions } from "~/components/ui/dialog";
import { Field } from "~/components/ui/field";
import { InlineAlert } from "~/components/ui/inline-alert";
import { Textarea } from "~/components/ui/input";
import { Select } from "~/components/ui/select";
import { useMutation } from "~/lib/calls";
import { useCompetitionScope } from "~/lib/competitionScope";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { refusalCode, useWrite } from "~/lib/refusal";

type Mission = { missionId: Id<"missions">; competitionId: Id<"competitions">; timezone: string };

/**
 * Record completion, for a `review` holder on an open or closed Mission
 * (`missions.get`'s `canRecord`): a dialog that records an approved claim for
 * a Team the viewer saw complete it, then opens that claim.
 */
export function RecordCompletion({ mission }: { mission: Mission }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          {m["mission.recordCompletion.action"]()}
        </Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={m["mission.recordCompletion.title"]()}
        description={m["mission.recordCompletion.description"]()}
      >
        <RecordForm mission={mission} />
      </Dialog>
    </>
  );
}

const noteIssue = (note: string) => {
  const trimmed = note.trim();
  return trimmed === "" || trimmed.length > ADJUSTMENT_REASON_MAX
    ? m["mission.recordCompletion.noteInvalid"]({ max: ADJUSTMENT_REASON_MAX })
    : null;
};

// The live Teams the viewer may review, so their own is left out unless they
// are an Admin; the Team's linkable Entries follow the pick. The note is
// required, on the Ledger's reason rule, and refused inline with no write; any
// other refusal (`completionLimitReached`, a link gone stale) is an alert above
// the actions, and the dialog stays.
function RecordForm({ mission }: { mission: Mission }) {
  const navigate = useNavigate();
  const { grants } = useCompetitionScope();
  const record = useMutation(api.missionClaims.record);
  const listed = useQuery(api.teams.listForViewer, { competitionId: mission.competitionId });
  const teams = (listed?.teams ?? []).filter((team) =>
    can(grants, "review", { teamId: team.teamId }),
  );
  const [picked, setPicked] = useState<Id<"teams"> | undefined>(undefined);
  const teamId = picked ?? teams[0]?.teamId;
  const [note, setNote] = useState("");
  const [linked, setLinked] = useState<Id<"entries">[]>([]);
  const [teamError, setTeamError] = useState<string | null>(null);
  const { pending, issue: error, setIssue, check, refused, run } = useWrite();
  const [formRef, focusFirstInvalid] = useInvalidFocus();

  const opened = (claimId: Id<"missionClaims">) => {
    toast.success(m["mission.recordCompletion.recorded"]());
    return navigate({
      to: "/c/$competitionId/missions/$missionId/claims/$claimId",
      params: { competitionId: mission.competitionId, missionId: mission.missionId, claimId },
    });
  };
  // A bad note is the form's own error; anything else is the alert.
  const onField = (thrown: unknown) => {
    const bad = refusalCode(thrown) === "invalidReason";
    if (bad) {
      setIssue(noteIssue(""));
      focusFirstInvalid();
    }
    return bad;
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTeamError(teamId === undefined ? m["mission.recordCompletion.teamRequired"]() : null);
    if (!check(noteIssue(note)) || teamId === undefined) return focusFirstInvalid();
    const args = {
      missionId: mission.missionId,
      teamId,
      note: note.trim(),
      linkedEntryIds: linked,
    };
    run(() => record(args), { done: opened, onField });
  };

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-4">
      <Field label={m["mission.recordCompletion.team"]()} error={teamError}>
        <Select
          value={teamId ?? ""}
          onValueChange={(next) => {
            setPicked(teams.find((team) => team.teamId === next)?.teamId);
            // Another Team's Entries are not this one's.
            setLinked([]);
          }}
          options={teams.map((team) => ({ value: team.teamId, label: team.name }))}
        />
      </Field>
      <Field
        label={m["mission.recordCompletion.note"]()}
        error={error}
        limit={{ length: note.trim().length, max: ADJUSTMENT_REASON_MAX }}
      >
        <Textarea value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      {teamId !== undefined && (
        <LinkedEntriesPicker
          key={teamId}
          competitionId={mission.competitionId}
          teamId={teamId}
          timeZone={mission.timezone}
          value={linked}
          onChange={setLinked}
        />
      )}
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      <DialogActions submit={m["mission.recordCompletion.submit"]()} pending={pending} />
    </form>
  );
}
