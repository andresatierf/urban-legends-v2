import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { ENTRY_DESCRIPTION_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { ActionButton } from "../../../../components/ActionButton";
import { ConfirmSheet } from "../../../../components/ConfirmSheet";
import { EmptyState } from "../../../../components/EmptyState";
import { InlineRefusal } from "../../../../components/InlineRefusal";
import { LoadingView } from "../../../../components/LoadingView";
import {
  displayName,
  type EntryDraft,
  EntryFields,
  entryDescriptionValid,
  RosterPicker,
} from "../../../../entries/EntryFields";
import { entryChanges } from "../../../../entries/edits";
import { type Entry, entryRefusal } from "../../../../entries/EntryEditing";
import { RosterMark } from "../../../../entries/EntryParts";

type Options = FunctionReturnType<typeof api.entries.formOptions>;
type Team = FunctionReturnType<typeof api.teams.get>;
type Participation = Entry["participations"][number];

// Edit Entry, for the creator or Captain (`canEdit`): Record Entry's fields,
// the roster with Remove on every member but the creator, and the Teammates
// not on it yet to add. The Entry is read through entries.get, so one the
// viewer cannot see is notFound to the (app) ErrorBoundary, and one they can
// no longer edit (reviewed, or the Competition no longer active) says so.
export default function EditEntry() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();
  const entry = useQuery(api.entries.get, { entryId: entryId as Id<"entries"> });

  if (entry === undefined) return <LoadingView />;
  if (!entry.canEdit)
    return <EmptyState title={m["entry.editTitle"]()} body={m["entry.nothingToEdit"]()} />;
  return <EditableEntry entry={entry} />;
}

function EditableEntry({ entry }: { entry: Entry }) {
  const options = useQuery(api.entries.formOptions, { competitionId: entry.competitionId });
  const team = useQuery(api.teams.get, { teamId: entry.teamId });

  if (options === undefined || team === undefined) return <LoadingView />;
  return <EditForm entry={entry} options={options} team={team} />;
}

// The fields start from the Entry as loaded and stay the viewer's while they
// edit. Save sends only what changed, then adds the picked Teammates, and goes
// back to the Entry; a refusal shows under the button. Removing a member is its
// own confirmed write, since it deletes their Evidence, and the roster follows
// the live Entry.
function EditForm({ entry, options, team }: { entry: Entry; options: Options; team: Team }) {
  const router = useRouter();
  const update = useMutation(api.entries.update);
  const addMembers = useMutation(api.entries.addMembers);
  const [draft, setDraft] = useState<EntryDraft>(() => ({
    tier: entry.tier,
    occurredAt: entry.occurredAt,
    description: entry.description ?? "",
  }));
  const [adding, setAdding] = useState<string[]>([]);
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);

  const onRoster = new Set<string>(entry.participations.map((p) => p.userId));
  const teammates = team.roster.filter((member) => !onRoster.has(member.userId));
  const picked = adding.filter((userId) => !onRoster.has(userId));
  const describeRefusal = entryRefusal(entry, team.roster);

  const save = async () => {
    const changes = entryChanges(entry, draft);
    if (changes !== undefined) await update({ entryId: entry.entryId, ...changes });
    if (picked.length > 0)
      await addMembers({ entryId: entry.entryId, userIds: picked as Id<"users">[] });
  };

  const submit = async () => {
    if (!entryDescriptionValid(draft.description)) {
      setMessage(m["entry.descriptionTooLong"]({ max: ENTRY_DESCRIPTION_MAX }));
      return;
    }

    setMessage(undefined);
    setPending(true);
    try {
      await save();
      router.dismissTo({ pathname: "/entries/[entryId]", params: { entryId: entry.entryId } });
    } catch (error) {
      setMessage(describeRefusal(error));
      setPending(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-6 p-6"
      keyboardShouldPersistTaps="handled"
    >
      <EntryFields
        tiers={options.tiers}
        timeZone={entry.timezone}
        value={draft}
        onChange={setDraft}
      />

      <View className="gap-3">
        <Text
          accessibilityRole="header"
          className="font-heading text-lg font-semibold text-foreground"
        >
          {m["entry.roster"]()}
        </Text>
        {entry.participations.map((participation) => (
          <RosterRow
            key={participation.participationId}
            entry={entry}
            participation={participation}
          />
        ))}
      </View>

      {teammates.length > 0 && (
        <RosterPicker
          team={teammates}
          value={picked}
          onChange={setAdding}
          label={m["entry.addMembers"]()}
        />
      )}

      <View className="gap-2">
        <ActionButton
          label={m["entry.saveChanges"]()}
          pending={pending}
          onPress={() => void submit()}
        />
        <InlineRefusal message={message} />
      </View>
    </ScrollView>
  );
}

// One roster member; every one but the creator can be removed.
function RosterRow({ entry, participation }: { entry: Entry; participation: Participation }) {
  const removeMember = useMutation(api.entries.removeMember);
  const [confirming, setConfirming] = useState(false);
  const name = displayName(participation.user);

  return (
    <View className="gap-3 rounded-lg border border-border bg-card p-4">
      <RosterMark member={participation} />
      {participation.userId !== entry.createdBy && (
        <ActionButton
          label={m["entry.removeMember"]({ name })}
          variant="outline"
          onPress={() => setConfirming(true)}
        />
      )}
      {confirming && (
        <ConfirmSheet
          title={m["entry.removeMemberTitle"]({ name })}
          body={m["entry.removeMemberBody"]()}
          confirmLabel={m["entry.removeMemberConfirm"]()}
          describeRefusal={entryRefusal(entry)}
          onConfirm={() => removeMember({ entryId: entry.entryId, userId: participation.userId })}
          onClose={() => setConfirming(false)}
        />
      )}
    </View>
  );
}
