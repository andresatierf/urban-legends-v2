import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type ReactNode, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { ActionButton } from "../components/ActionButton";
import { InlineRefusal, useInlineRefusal } from "../components/InlineRefusal";
import { Sheet } from "../components/Sheet";
import { UserIdentity } from "../components/UserIdentity";
import { MessageInput } from "./JoinActions";

// A Team's side of its JoinRequests, as its Captain sees them on My Team: the
// requests to answer, the invites sent, and a way to send another. teams.requests
// and searchInvitees refuse anyone without captainTeam, so the parent mounts
// this only for the Captain. Each row gets its own refusal, shown under it.

type Pending = FunctionReturnType<typeof api.teams.requests>["requests"][number];

export function CaptainJoinRequests({ teamId }: { teamId: Id<"teams"> }) {
  const pending = useQuery(api.teams.requests, { teamId });
  const [inviting, setInviting] = useState(false);

  if (pending === undefined) return null;

  return (
    <View className="gap-6">
      <Section title={m["teams.requestsHeading"]()} empty={m["teams.noRequests"]()}>
        {pending.requests.map((request) => (
          <RequestRow key={request.joinRequestId} request={request} />
        ))}
      </Section>
      <Section title={m["teams.invitesHeading"]()} empty={m["teams.noInvites"]()}>
        {pending.invites.map((invite) => (
          <InviteRow key={invite.joinRequestId} invite={invite} />
        ))}
      </Section>
      <ActionButton label={m["teams.sendInvite"]()} onPress={() => setInviting(true)} />
      {inviting && <InviteSheet teamId={teamId} onClose={() => setInviting(false)} />}
    </View>
  );
}

function Section({ title, empty, children }: { title: string; empty: string; children: ReactNode[] }) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="font-heading text-lg font-semibold text-foreground">
        {title}
      </Text>
      {children.length === 0 ? <Text className="font-sans text-muted-foreground">{empty}</Text> : children}
    </View>
  );
}

function RequestRow({ request }: { request: Pending }) {
  const accept = useMutation(api.joinRequests.accept);
  const reject = useMutation(api.joinRequests.reject);
  const refusal = useInlineRefusal();
  const { joinRequestId } = request;

  return (
    <View testID={`request-${joinRequestId}`} className="gap-2 rounded-lg border border-border bg-card p-4">
      <UserIdentity user={request.user} />
      {request.message !== undefined && <Text className="font-sans text-card-foreground">{request.message}</Text>}
      <View className="flex-row gap-2">
        <View className="flex-1">
          <ActionButton
            label={m["teams.accept"]()}
            pending={refusal.pending}
            onPress={() => void refusal.run(() => accept({ joinRequestId }))}
          />
        </View>
        <View className="flex-1">
          <ActionButton
            label={m["teams.reject"]()}
            variant="outline"
            pending={refusal.pending}
            onPress={() => void refusal.run(() => reject({ joinRequestId }))}
          />
        </View>
      </View>
      <InlineRefusal message={refusal.message} />
    </View>
  );
}

function InviteRow({ invite }: { invite: Pending }) {
  const cancel = useMutation(api.joinRequests.cancel);
  const refusal = useInlineRefusal();
  const { joinRequestId } = invite;

  return (
    <View testID={`invite-${joinRequestId}`} className="gap-2 rounded-lg border border-border bg-card p-4">
      <UserIdentity user={invite.user} />
      <ActionButton
        label={m["teams.cancelInvite"]()}
        variant="outline"
        pending={refusal.pending}
        onPress={() => void refusal.run(() => cancel({ joinRequestId }))}
      />
      <InlineRefusal message={refusal.message} />
    </View>
  );
}

type Invitee = FunctionReturnType<typeof api.teams.searchInvitees>[number];

// The search's results as radios, nothing before a search, and a line when it found no one.
function Invitees({
  results,
  invitee,
  onPick,
}: {
  results: Invitee[] | undefined;
  invitee: Id<"users"> | undefined;
  onPick: (userId: Id<"users">) => void;
}) {
  if (results === undefined) return null;
  if (results.length === 0) return <Text className="font-sans text-muted-foreground">{m["teams.noInvitees"]()}</Text>;

  return (
    <View accessibilityRole="radiogroup" className="gap-2">
      {results.map(({ userId, displayName }) => {
        const checked = invitee === userId;
        return (
          <Pressable
            key={userId}
            accessibilityRole="radio"
            accessibilityLabel={displayName}
            accessibilityState={{ checked }}
            onPress={() => onPick(userId)}
            className={`rounded-md border bg-card px-4 py-3 ${checked ? "border-primary" : "border-border"}`}
          >
            <Text className="font-sans font-medium text-card-foreground">{displayName}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Finds someone to invite, picked from the search results; closes once the invite lands. */
function InviteSheet({ teamId, onClose }: { teamId: Id<"teams">; onClose: () => void }) {
  const invite = useMutation(api.joinRequests.invite);
  const refusal = useInlineRefusal();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Id<"users"> | undefined>(undefined);
  const [message, setMessage] = useState("");
  const results = useQuery(api.teams.searchInvitees, query.trim() === "" ? "skip" : { teamId, query });
  // A pick counts only while its radio is on screen, so a changed search never
  // invites someone the Captain can no longer see.
  const invitee = results?.find(({ userId }) => userId === picked)?.userId;

  const send = async () => {
    if (invitee === undefined) return;
    const trimmed = message.trim();
    if (await refusal.run(() => invite({ teamId, userId: invitee, message: trimmed || undefined }))) onClose();
  };

  return (
    <Sheet title={m["teams.sendInvite"]()} onClose={onClose}>
      <TextInput
        accessibilityLabel={m["teams.inviteSearch"]()}
        placeholder={m["teams.inviteSearch"]()}
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        autoCorrect={false}
        className="rounded-md border border-input bg-background px-3 py-2 font-sans text-foreground"
      />
      <Invitees results={results} invitee={invitee} onPick={setPicked} />
      <MessageInput value={message} onChangeText={setMessage} />
      <ActionButton
        label={m["teams.sendInvite"]()}
        pending={refusal.pending}
        disabled={invitee === undefined}
        onPress={() => void send()}
      />
      <InlineRefusal message={refusal.message} />
    </Sheet>
  );
}
