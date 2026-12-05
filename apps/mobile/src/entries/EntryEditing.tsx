import { api } from "@urban-legends/backend/api";
import type { DeletedUser } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRouter } from "expo-router";
import { type RefObject, useState } from "react";
import { View } from "react-native";
import { ActionButton } from "../components/ActionButton";
import { ConfirmSheet } from "../components/ConfirmSheet";
import { LinkButton } from "../components/LinkButton";
import { entryRefusalText } from "../session/refusal";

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
 * so its write is refused inline rather than vanishing. `leaving` is set for
 * the length of a Delete, so the screen can tell its own Delete's notFound
 * from any other.
 */
export function EntryActions({ entry, leaving }: { entry: Entry; leaving: RefObject<boolean> }) {
  const router = useRouter();
  const remove = useMutation(api.entries.remove);
  const withdraw = useMutation(api.entries.withdraw);
  const [confirming, setConfirming] = useState<"delete" | "withdraw" | null>(null);
  const close = () => setConfirming(null);
  const describeRefusal = entryRefusal(entry);

  return (
    <View className="gap-3">
      {entry.canEdit && (
        <>
          <LinkButton
            href={{ pathname: "/entries/[entryId]/edit", params: { entryId: entry.entryId } }}
            label={m["entries.edit"]()}
          />
          <ActionButton label={m["entries.delete"]()} variant="outline" onPress={() => setConfirming("delete")} />
        </>
      )}
      {entry.canWithdraw && (
        <ActionButton label={m["entries.withdraw"]()} variant="outline" onPress={() => setConfirming("withdraw")} />
      )}
      {confirming === "delete" && (
        <ConfirmSheet
          title={m["entries.deleteTitle"]()}
          body={m["entries.deleteBody"]()}
          confirmLabel={m["entries.delete"]()}
          describeRefusal={describeRefusal}
          onConfirm={async () => {
            leaving.current = true;
            try {
              await remove({ entryId: entry.entryId });
            } catch (error) {
              leaving.current = false;
              throw error;
            }
            router.dismissTo("/entries");
          }}
          onClose={close}
        />
      )}
      {confirming === "withdraw" && (
        <ConfirmSheet
          title={m["entries.withdrawTitle"]()}
          body={m["entries.withdrawBody"]()}
          confirmLabel={m["entries.withdraw"]()}
          describeRefusal={describeRefusal}
          onConfirm={() => withdraw({ entryId: entry.entryId })}
          onClose={close}
        />
      )}
    </View>
  );
}
