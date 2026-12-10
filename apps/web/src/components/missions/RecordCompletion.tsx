import { useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { ADJUSTMENT_REASON_MAX, can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import { type FormEvent, useId, useState } from "react";
import { toast } from "sonner";
import { Field, input } from "~/components/CompetitionDetailsFields";
import { FieldError, SelectField } from "~/components/FormFields";
import { LinkedEntriesPicker } from "~/components/missions/LinkedEntriesPicker";
import { Button } from "~/components/ui/button";
import { DialogActions, FormDialog } from "~/components/ui/dialog";
import { useCompetitionScope } from "~/lib/competitionScope";
import { refusalCode, toastRefusal } from "~/lib/refusal";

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
        <Button variant="outline" onClick={() => setOpen(true)}>
          {m["mission.recordCompletion.action"]()}
        </Button>
      </div>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={m["mission.recordCompletion.title"]()}
        description={m["mission.recordCompletion.description"]()}
      >
        <RecordForm mission={mission} />
      </FormDialog>
    </>
  );
}

const noteIssue = (note: string) => {
  const trimmed = note.trim();
  return trimmed === "" || trimmed.length > ADJUSTMENT_REASON_MAX
    ? m["mission.recordCompletion.noteInvalid"]({ max: ADJUSTMENT_REASON_MAX })
    : null;
};

// A refused record: a bad note is the form's own error, anything else a toast
// with no inline error.
function recordRefused(thrown: unknown): string | null {
  if (refusalCode(thrown) === "invalidReason") return noteIssue("");
  toastRefusal(thrown);
  return null;
}

function TeamSelect({
  id,
  teams,
  value,
  onChange,
}: {
  id: string;
  teams: { teamId: Id<"teams">; name: string }[];
  value: Id<"teams"> | undefined;
  onChange: (teamId: Id<"teams"> | undefined) => void;
}) {
  return (
    <SelectField
      id={id}
      label={m["mission.recordCompletion.team"]()}
      value={value ?? ""}
      onChange={(next) => onChange(teams.find((team) => team.teamId === next)?.teamId)}
    >
      {teams.map((team) => (
        <option key={team.teamId} value={team.teamId}>
          {team.name}
        </option>
      ))}
    </SelectField>
  );
}

// The live Teams the viewer may review, so their own is left out unless they
// are an Admin; the Team's linkable Entries follow the pick. The note is
// required, on the Ledger's reason rule, and refused inline with no write; any
// other refusal (`completionLimitReached`, a link gone stale) is a toast and the
// dialog stays.
function RecordForm({ mission }: { mission: Mission }) {
  const id = useId();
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
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const issue = noteIssue(note);
    setError(issue);
    if (issue !== null || teamId === undefined) return;

    setPending(true);
    try {
      const claimId = await record({
        missionId: mission.missionId,
        teamId,
        note: note.trim(),
        linkedEntryIds: linked,
      });
      toast.success(m["mission.recordCompletion.recorded"]());
      await navigate({
        to: "/c/$competitionId/missions/$missionId/claims/$claimId",
        params: { competitionId: mission.competitionId, missionId: mission.missionId, claimId },
      });
    } catch (thrown) {
      setError(recordRefused(thrown));
      setPending(false);
    }
  };

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <TeamSelect
        id={`${id}-team`}
        teams={teams}
        value={teamId}
        onChange={(next) => {
          setPicked(next);
          // Another Team's Entries are not this one's.
          setLinked([]);
        }}
      />
      <Field id={`${id}-note`} label={m["mission.recordCompletion.note"]()}>
        <textarea
          id={`${id}-note`}
          value={note}
          rows={3}
          aria-invalid={error !== null}
          aria-describedby={error === null ? undefined : `${id}-note-error`}
          onChange={(event) => setNote(event.target.value)}
          className={`${input} max-w-none py-2`}
        />
        <FieldError id={`${id}-note-error`} error={error} />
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
      <DialogActions
        submit={m["mission.recordCompletion.submit"]()}
        disabled={pending || teamId === undefined}
      />
    </form>
  );
}
