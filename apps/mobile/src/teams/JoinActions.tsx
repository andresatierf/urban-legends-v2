import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { JOIN_MESSAGE_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { type RefObject, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { Button } from "../components/Button";
import { InlineAlert, useInlineRefusal } from "../components/InlineAlert";
import { Sheet } from "../components/Sheet";

// A Spectator's side of a JoinRequest, shared by the Teams tab and Home. Each
// row gets its own refusal, shown under the row that caused it.

/**
 * Accept beside its refusing counterpart (Decline, Reject), sharing one pending
 * state. In a list row, `names` names both by the row's subject.
 */
function DecisionButtons({
  rejectLabel,
  names,
  pending,
  onAccept,
  onReject,
}: {
  rejectLabel: string;
  names?: { accept: string; reject: string };
  pending: boolean;
  onAccept: () => void;
  onReject: () => void;
}) {
  return (
    <View className="flex-row gap-2">
      <View className="flex-1">
        <Button
          label={m["teams.accept"]()}
          accessibleName={names?.accept}
          pending={pending}
          onPress={onAccept}
        />
      </View>
      <View className="flex-1">
        <Button
          label={rejectLabel}
          accessibleName={names?.reject}
          variant="destructive-outline"
          pending={pending}
          onPress={onReject}
        />
      </View>
    </View>
  );
}

/**
 * A pending invite: its message as the Team wrote it, then Accept and Decline,
 * named by the inviting `team` when given (a Teams tab row).
 */
export function InviteActions({
  joinRequestId,
  message,
  team,
  onAccepted,
}: {
  joinRequestId: Id<"joinRequests">;
  message?: string;
  team?: string;
  onAccepted?: () => void;
}) {
  const accept = useMutation(api.joinRequests.accept);
  const reject = useMutation(api.joinRequests.reject);
  const refusal = useInlineRefusal();

  const onAccept = async () => {
    if (await refusal.run(() => accept({ joinRequestId }))) onAccepted?.();
  };

  return (
    <View className="gap-2">
      {message !== undefined && (
        <Text className="font-sans font-regular text-card-foreground">{message}</Text>
      )}
      <DecisionButtons
        rejectLabel={m["teams.decline"]()}
        names={
          team === undefined
            ? undefined
            : {
                accept: m["teams.acceptInvite"]({ team }),
                reject: m["teams.declineInvite"]({ team }),
              }
        }
        pending={refusal.pending}
        onAccept={() => void onAccept()}
        onReject={() => void refusal.run(() => reject({ joinRequestId }))}
      />
      <InlineAlert message={refusal.message} />
    </View>
  );
}

/** A pending request the viewer sent, which they may withdraw; Cancel is named by `team` when given. */
export function RequestedActions({
  joinRequestId,
  team,
}: {
  joinRequestId: Id<"joinRequests">;
  team?: string;
}) {
  const cancel = useMutation(api.joinRequests.cancel);
  const refusal = useInlineRefusal();

  return (
    <View className="gap-2">
      <Text className="font-sans font-regular text-muted-foreground">{m["teams.requested"]()}</Text>
      <Button
        label={m["teams.cancelRequest"]()}
        accessibleName={team === undefined ? undefined : m["teams.cancelRequestNamed"]({ team })}
        variant="outline"
        pending={refusal.pending}
        onPress={() => void refusal.run(() => cancel({ joinRequestId }))}
      />
      <InlineAlert message={refusal.message} />
    </View>
  );
}

/** Asks to join `teamId` with an optional message; closes once the request lands. */
export function RequestSheet({
  teamId,
  teamName,
  trigger,
  onClose,
}: {
  teamId: Id<"teams">;
  teamName: string;
  trigger: RefObject<View | null>;
  onClose: () => void;
}) {
  const request = useMutation(api.joinRequests.request);
  const refusal = useInlineRefusal();
  const [message, setMessage] = useState("");

  const send = async () => {
    const trimmed = message.trim();
    if (await refusal.run(() => request({ teamId, message: trimmed || undefined }))) onClose();
  };

  return (
    <Sheet
      title={m["teams.requestSheetTitle"]({ team: teamName })}
      trigger={trigger}
      onClose={onClose}
    >
      <MessageInput value={message} onChangeText={setMessage} />
      <Button
        label={m["teams.sendRequest"]()}
        pending={refusal.pending}
        onPress={() => void send()}
      />
      <InlineAlert message={refusal.message} />
    </Sheet>
  );
}

/** The optional message a request or invite carries, capped where the server caps it. */
export function MessageInput({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (text: string) => void;
}) {
  return (
    <View className="gap-2">
      <Text className="font-sans font-semibold text-foreground">{m["teams.messageLabel"]()}</Text>
      <TextInput
        aria-label={m["teams.messageLabel"]()}
        value={value}
        onChangeText={onChangeText}
        maxLength={JOIN_MESSAGE_MAX}
        multiline
        className="rounded-lg border border-input bg-background px-3 py-2 font-sans font-regular text-foreground"
      />
    </View>
  );
}
