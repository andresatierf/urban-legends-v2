import { api } from "@urban-legends/backend/api";
import { type DeletedUser, entryRefusalText } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRouter } from "expo-router";
import { type RefObject, useRef, useState } from "react";
import { View } from "react-native";
import { Button, ButtonLink } from "../components/Button";
import { ConfirmSheet } from "../components/ConfirmSheet";

export type Entry = FunctionReturnType<typeof api.entries.get>;

type Member = { userId: string; user: DeletedUser | { displayName: string } };

/**
 * An Entry write's refusal, worded with the Entry's zone and, for a per-person
 * Cap, the member it caught: one on the roster, or a Teammate being added.
 */
export function entryRefusal(entry: Entry, teammates: Member[] = []) {
  return (error: unknown) =>
    entryRefusalText(error, {
      timeZone: entry.timezone,
      memberName: (userId) => {
        const members: Member[] = [...entry.participations, ...teammates];
        const user = members.find((member) => member.userId === userId)?.user;
        return user === undefined || "deleted" in user ? user : user.displayName;
      },
    });
}

/**
 * The Entry screen's own writes: Edit and Delete for the creator or Captain
 * (`canEdit`), Withdraw for a non-creator's unfulfilled Participation
 * (`canWithdraw`). Both flags already need an open Entry in an `active`
 * Competition. An open sheet stays up when the Entry moves on underneath it,
 * so its write is refused inline rather than vanishing. `onLeaving` is told
 * when a Delete starts (and when it is refused), so the screen can tell its
 * own Delete's notFound from any other.
 */
export function EntryActions({
  entry,
  onLeaving,
}: {
  entry: Entry;
  onLeaving: (leaving: boolean) => void;
}) {
  const withdraw = useMutation(api.entries.withdraw);
  const [confirming, setConfirming] = useState<"delete" | "withdraw" | null>(null);
  const close = () => setConfirming(null);
  const deleteButton = useRef<View>(null);
  const withdrawButton = useRef<View>(null);
  const describeRefusal = entryRefusal(entry);

  return (
    <View className="gap-3">
      <EditActions
        entry={entry}
        deleteButton={deleteButton}
        onDelete={() => setConfirming("delete")}
      />
      {entry.canWithdraw && (
        <Button
          label={m["entry.withdraw"]()}
          variant="destructive-outline"
          ref={withdrawButton}
          onPress={() => setConfirming("withdraw")}
        />
      )}
      {confirming === "delete" && (
        <DeleteSheet
          entry={entry}
          onLeaving={onLeaving}
          describeRefusal={describeRefusal}
          trigger={deleteButton}
          onClose={close}
        />
      )}
      {confirming === "withdraw" && (
        <ConfirmSheet
          trigger={withdrawButton}
          title={m["entry.withdrawTitle"]()}
          body={m["entry.withdrawBody"]()}
          confirmLabel={m["entry.withdraw"]()}
          describeRefusal={describeRefusal}
          onConfirm={() => withdraw({ entryId: entry.entryId })}
          onClose={close}
        />
      )}
    </View>
  );
}

// Edit and Delete, for the creator or Captain.
function EditActions({
  entry,
  deleteButton,
  onDelete,
}: {
  entry: Entry;
  deleteButton: RefObject<View | null>;
  onDelete: () => void;
}) {
  if (!entry.canEdit) return null;

  return (
    <>
      <ButtonLink
        href={{ pathname: "/entries/[entryId]/edit", params: { entryId: entry.entryId } }}
        label={m["entry.edit"]()}
      />
      <Button
        ref={deleteButton}
        label={m["entry.delete"]()}
        variant="destructive-outline"
        onPress={onDelete}
      />
    </>
  );
}

function DeleteSheet({
  entry,
  onLeaving,
  describeRefusal,
  trigger,
  onClose,
}: {
  entry: Entry;
  onLeaving: (leaving: boolean) => void;
  describeRefusal: (error: unknown) => string;
  trigger: RefObject<View | null>;
  onClose: () => void;
}) {
  const router = useRouter();
  const remove = useMutation(api.entries.remove);

  return (
    <ConfirmSheet
      trigger={trigger}
      title={m["entry.deleteTitle"]()}
      body={m["entry.deleteBody"]()}
      confirmLabel={m["entry.delete"]()}
      describeRefusal={describeRefusal}
      onConfirm={async () => {
        onLeaving(true);
        try {
          await remove({ entryId: entry.entryId });
        } catch (error) {
          onLeaving(false);
          throw error;
        }
        router.dismissTo("/entries");
      }}
      onClose={onClose}
    />
  );
}
