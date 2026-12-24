import { useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { entryRefusalText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import {
  DescriptionField,
  type EntryIssues,
  entryIssues,
  OccurredAtField,
  TierSelect,
} from "~/components/entries/EntryFields";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { Dialog, DialogActions } from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Checkbox, CheckboxGroup } from "~/components/ui/checkbox";
import { Field } from "~/components/ui/field";
import { InlineAlert } from "~/components/ui/inline-alert";
import { userName } from "~/components/UserIdentity";
import { useMutation } from "~/lib/calls";
import { wallTime, zonedInstant } from "~/lib/datetime";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { useFirstFieldFocus, useInlineEdit } from "~/components/DetailParts";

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
  const edit = useInlineEdit();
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
        <Button
          ref={edit.editRef}
          variant="secondary"
          aria-expanded={edit.editing}
          onClick={edit.open}
        >
          {m["entry.edit"]()}
        </Button>
        {candidates.length > 0 && (
          <Button variant="secondary" onClick={() => setAdding(true)}>
            {m["entry.addMembers"]()}
          </Button>
        )}
        <Button variant="destructive-outline" onClick={() => setDeleting(true)}>
          {m["entry.delete"]()}
        </Button>
      </div>

      {edit.editing && <EditEntryForm entry={entry} team={team} onDone={edit.close} />}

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
  const options = useQuery(api.entries.formOptions, { competitionId: entry.competitionId });
  const update = useMutation(api.entries.update);
  const initialWhen = wallTime(entry.occurredAt, entry.timezone);
  const [tier, setTier] = useState(entry.tier);
  const [when, setWhen] = useState(initialWhen);
  const [description, setDescription] = useState(entry.description ?? "");
  const [issues, setIssues] = useState<EntryIssues>({});
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<EntryChanges | null>(null);
  const [formRef, focusFirstInvalid] = useInvalidFocus();
  useFirstFieldFocus(formRef);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const occurredAt = when === initialWhen ? entry.occurredAt : zonedInstant(when, entry.timezone);
    const refused = entryIssues(occurredAt, description);
    setIssues(refused);
    if (Object.keys(refused).length > 0) return focusFirstInvalid();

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
      ref={formRef}
      aria-label={m["entry.editTitle"]()}
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-4 border-y border-border py-4"
    >
      <TierSelect
        value={tier}
        onChange={setTier}
        tiers={options?.tiers ?? [{ key: entry.tier, label: entry.tierLabel }]}
      />

      <OccurredAtField
        value={when}
        onChange={setWhen}
        timeZone={entry.timezone}
        error={issues.when}
      />

      <DescriptionField value={description} onChange={setDescription} error={issues.description} />

      {error !== null && <InlineAlert focus>{error}</InlineAlert>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit">{m["entry.saveChanges"]()}</Button>
        <Button type="button" variant="secondary" onClick={onDone}>
          {m["common.cancel"]()}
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
  const [pickError, setPickError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [formRef, focusFirstInvalid] = useInvalidFocus();

  const close = () => {
    setPicked([]);
    setPickError(null);
    setError(null);
    onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (picked.length === 0) {
      setPickError(m["entry.addMembersPick"]());
      return focusFirstInvalid();
    }
    setPickError(null);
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
      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => void submit(event)}
        className="flex flex-col gap-4"
      >
        <Field label={m["entry.whoTookPart"]()} group error={pickError}>
          <CheckboxGroup value={picked} onValueChange={(next) => setPicked(next as Id<"users">[])}>
            {candidates.map((member) => (
              <Checkbox key={member.userId} value={member.userId}>
                {userName(member.user)}
              </Checkbox>
            ))}
          </CheckboxGroup>
        </Field>
        {error !== null && <InlineAlert focus>{error}</InlineAlert>}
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
        <Button variant="destructive-outline" size="sm" onClick={() => setConfirming(true)}>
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
          variant="destructive-outline"
          size="sm"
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
