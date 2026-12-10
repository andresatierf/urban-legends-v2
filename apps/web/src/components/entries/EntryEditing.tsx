import { useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { ENTRY_DESCRIPTION_MAX, entryRefusalText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useId, useState } from "react";
import { toast } from "sonner";
import { TextareaField } from "~/components/CompetitionDetailsFields";
import { OccurredAtField, TierSelect } from "~/components/entries/EntryFields";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { Dialog, DialogActions } from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { userName } from "~/components/UserIdentity";
import { wallTime, zonedInstant } from "~/lib/datetime";

// Correcting an open Entry in place on its detail page. The creator or Captain
// (`canEdit`) edits the Tier, description and `occurredAt`, adds and removes
// members, and deletes it; a non-creator member withdraws their own unfulfilled
// Participation (`canWithdraw`). Each control shows only while `entries.get`
// allows it, so none shows on a reviewed Entry or an ended Competition.

type Entry = FunctionReturnType<typeof api.entries.get>;
type Participation = Entry["participations"][number];
type Team = FunctionReturnType<typeof api.teams.get>;

/** A refusal as a sentence, naming a capped member from the Team or the roster. */
function refusalText(thrown: unknown, entry: Entry, team?: Team): string {
  const memberName = (userId: string) => {
    const member =
      team?.roster.find((row) => row.userId === userId) ??
      entry.participations.find((row) => row.userId === userId);
    return member === undefined ? undefined : userName(member.user);
  };
  return entryRefusalText(thrown, { timeZone: entry.timezone, memberName });
}

/** Edit, Add members and Delete for the creator or Captain, with the inline edit form below them. */
export function EntryManagement({ entry }: { entry: Entry }) {
  const team = useQuery(api.teams.get, entry.canEdit ? { teamId: entry.teamId } : "skip");
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const remove = useMutation(api.entries.remove);
  const navigate = useNavigate();

  if (!entry.canEdit) return null;
  const onRoster = new Set(entry.participations.map((p) => p.userId));
  const candidates = team?.roster.filter((member) => !onRoster.has(member.userId)) ?? [];

  const deleteEntry = async () => {
    await remove({ entryId: entry.entryId });
    toast.success(m["entry.deleted"]());
    await navigate({
      to: "/c/$competitionId/entries",
      params: { competitionId: entry.competitionId },
    });
  };

  return (
    <section aria-label={m["entry.editTitle"]()} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setEditing(true)} disabled={editing}>
          {m["entry.edit"]()}
        </Button>
        {candidates.length > 0 && (
          <Button variant="outline" onClick={() => setAdding(true)}>
            {m["entry.addMembers"]()}
          </Button>
        )}
        <Button variant="destructive-outline" onClick={() => setDeleting(true)}>
          {m["entry.delete"]()}
        </Button>
      </div>

      {editing && <EditEntryForm entry={entry} team={team} onDone={() => setEditing(false)} />}

      <AddMembersDialog
        open={adding}
        entry={entry}
        team={team}
        candidates={candidates}
        onClose={() => setAdding(false)}
      />
      <ConfirmDialog
        open={deleting}
        title={m["entry.deleteTitle"]()}
        body={m["entry.deleteBody"]()}
        confirmLabel={m["entry.delete"]()}
        destructive
        onConfirm={deleteEntry}
        refusalText={(thrown) => refusalText(thrown, entry, team)}
        onClose={() => setDeleting(false)}
      />
    </section>
  );
}

type EntryChanges = { tier?: string; description?: string; occurredAt?: number };

// The Tier, when and description, starting from the Entry as it stands. Save
// asks first, then sends only the fields that changed, so an untouched
// `occurredAt` is never rewritten at the field's minute precision nor checked
// against the window and Caps again. A refusal (a Cap, the window, an Entry
// someone else moved on) stays in the form.
function EditEntryForm({
  entry,
  team,
  onDone,
}: {
  entry: Entry;
  team: Team | undefined;
  onDone: () => void;
}) {
  const id = useId();
  const options = useQuery(api.entries.formOptions, { competitionId: entry.competitionId });
  const update = useMutation(api.entries.update);
  const initialWhen = wallTime(entry.occurredAt, entry.timezone);
  const [tier, setTier] = useState(entry.tier);
  const [when, setWhen] = useState(initialWhen);
  const [description, setDescription] = useState(entry.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<EntryChanges | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const occurredAt = when === initialWhen ? entry.occurredAt : zonedInstant(when, entry.timezone);
    if (Number.isNaN(occurredAt)) return setError(m["error.occurredOutsideWindow"]());
    if (description.trim().length > ENTRY_DESCRIPTION_MAX) {
      return setError(m["entry.descriptionTooLong"]({ max: ENTRY_DESCRIPTION_MAX }));
    }

    const changes: EntryChanges = {
      ...(tier !== entry.tier && { tier }),
      ...(occurredAt !== entry.occurredAt && { occurredAt }),
      ...(description.trim() !== (entry.description ?? "") && { description }),
    };
    setError(null);
    if (Object.keys(changes).length === 0) return onDone();
    setConfirming(changes);
  };

  const save = async (changes: EntryChanges) => {
    try {
      await update({ entryId: entry.entryId, ...changes });
      toast.success(m["entry.saved"]());
      onDone();
    } catch (thrown) {
      setError(refusalText(thrown, entry, team));
    }
  };

  return (
    <form
      aria-label={m["entry.editTitle"]()}
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-4 rounded-sm border border-border p-4"
    >
      <TierSelect
        id={`${id}-tier`}
        value={tier}
        onChange={setTier}
        tiers={options?.tiers ?? [{ key: entry.tier, label: entry.tierLabel }]}
      />

      <OccurredAtField
        id={`${id}-when`}
        value={when}
        onChange={setWhen}
        timeZone={entry.timezone}
      />

      <TextareaField
        id={`${id}-description`}
        label={m["entry.description"]()}
        value={description}
        onChange={setDescription}
      />

      {error !== null && (
        <p role="alert" className="text-body text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          {m["common.cancel"]()}
        </Button>
        <Button type="submit" disabled={options === undefined}>
          {m["entry.saveChanges"]()}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming !== null}
        title={m["entry.saveTitle"]()}
        body={m["entry.saveBody"]()}
        confirmLabel={m["entry.saveChanges"]()}
        onConfirm={() => (confirming === null ? Promise.resolve() : save(confirming))}
        onClose={() => setConfirming(null)}
      />
    </form>
  );
}

// Picks live Teammates not yet on the roster. A Cap refusal names the member it
// caught and keeps the dialog open.
function AddMembersDialog({
  open,
  entry,
  team,
  candidates,
  onClose,
}: {
  open: boolean;
  entry: Entry;
  team: Team | undefined;
  candidates: Team["roster"];
  onClose: () => void;
}) {
  const addMembers = useMutation(api.entries.addMembers);
  const [picked, setPicked] = useState<Id<"users">[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const close = () => {
    setPicked([]);
    setError(null);
    onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (picked.length === 0) return setError(m["entry.addMembersPick"]());
    setPending(true);
    try {
      await addMembers({ entryId: entry.entryId, userIds: picked });
      toast.success(m["entry.membersAdded"]());
      close();
    } catch (thrown) {
      setError(refusalText(thrown, entry, team));
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()} title={m["entry.addMembers"]()}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-body font-semibold">{m["entry.whoTookPart"]()}</legend>
          {candidates.map((member) => (
            <label key={member.userId} className="inline-flex items-center gap-2 text-body">
              <input
                type="checkbox"
                checked={picked.includes(member.userId)}
                onChange={(event) =>
                  setPicked((current) =>
                    event.target.checked
                      ? [...current, member.userId]
                      : current.filter((userId) => userId !== member.userId),
                  )
                }
              />
              {userName(member.user)}
            </label>
          ))}
        </fieldset>
        {error !== null && (
          <p role="alert" className="text-body text-destructive">
            {error}
          </p>
        )}
        <DialogActions submit={m["entry.add"]()} pending={pending} />
      </form>
    </Dialog>
  );
}

/**
 * A roster row's own control: Remove for the creator or Captain on a member
 * other than the creator, or Withdraw on the viewer's own unfulfilled
 * Participation. Both ask first; a refusal stays in the confirm.
 */
export function RosterMemberAction({
  entry,
  participation,
  viewerId,
}: {
  entry: Entry;
  participation: Participation;
  viewerId: Id<"users">;
}) {
  const removeMember = useMutation(api.entries.removeMember);
  const withdraw = useMutation(api.entries.withdraw);
  const [confirming, setConfirming] = useState(false);
  const name = userName(participation.user);

  const own = participation.userId === viewerId;
  if (own && entry.canWithdraw) {
    return (
      <>
        <Button variant="outline" onClick={() => setConfirming(true)}>
          {m["entry.withdraw"]()}
        </Button>
        <ConfirmDialog
          open={confirming}
          title={m["entry.withdrawTitle"]()}
          body={m["entry.withdrawBody"]()}
          confirmLabel={m["entry.withdraw"]()}
          destructive
          onConfirm={() => withdraw({ entryId: entry.entryId })}
          refusalText={(thrown) => refusalText(thrown, entry)}
          onClose={() => setConfirming(false)}
        />
      </>
    );
  }
  if (entry.canEdit && participation.userId !== entry.createdBy) {
    return (
      <>
        <Button
          variant="ghost"
          aria-label={m["entry.removeMember"]({ name })}
          onClick={() => setConfirming(true)}
        >
          {m["entry.removeMemberConfirm"]()}
        </Button>
        <ConfirmDialog
          open={confirming}
          title={m["entry.removeMemberTitle"]({ name })}
          body={m["entry.removeMemberBody"]()}
          confirmLabel={m["entry.removeMemberConfirm"]()}
          destructive
          onConfirm={() => removeMember({ entryId: entry.entryId, userId: participation.userId })}
          refusalText={(thrown) => refusalText(thrown, entry)}
          onClose={() => setConfirming(false)}
        />
      </>
    );
  }
  return null;
}
