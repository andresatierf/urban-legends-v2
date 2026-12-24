import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type ReactNode, type RefObject, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Button } from "../components/Button";
import { Section } from "../components/DetailScreen";
import { Field } from "../components/Field";
import { InlineAlert, useInlineRefusal } from "../components/InlineAlert";
import { Sheet } from "../components/Sheet";
import { UserIdentity } from "../components/UserIdentity";
import { displayName } from "../entries/EntryFields";
import { useMutation } from "../lib/calls";
import { MessageInput } from "./JoinActions";

// A Team's side of its JoinRequests, as its Captain sees them on My Team: the
// requests to answer, the invites sent, and a way to send another. teams.requests
// and searchInvitees refuse anyone without captainTeam, so the parent mounts
// this only for the Captain. Each row's actions are named by the person; a
// refused one-click action shows at the top of its section and takes focus
// (docs/design/components.md#feedback).

type Pending = FunctionReturnType<typeof api.teams.requests>["requests"][number];
type Run = (write: () => Promise<unknown>) => Promise<boolean>;

export function CaptainJoinRequests({ teamId }: { teamId: Id<"teams"> }) {
  const pending = useQuery(api.teams.requests, { teamId });
  const [inviting, setInviting] = useState(false);
  const opener = useRef<View>(null);
  const requests = useInlineRefusal();
  const invites = useInlineRefusal();

  if (pending === undefined) return null;

  return (
    <>
      <RowsSection
        title={m["teams.requestsHeading"]()}
        empty={m["teams.noRequests"]()}
        refusal={requests.message}
      >
        {pending.requests.map((request) => (
          <RequestRow
            key={request.joinRequestId}
            request={request}
            pending={requests.pending}
            run={requests.run}
          />
        ))}
      </RowsSection>
      <RowsSection
        title={m["teams.invitesHeading"]()}
        empty={m["teams.noInvites"]()}
        refusal={invites.message}
      >
        {pending.invites.map((invite) => (
          <InviteRow
            key={invite.joinRequestId}
            invite={invite}
            pending={invites.pending}
            run={invites.run}
          />
        ))}
      </RowsSection>
      <Button
        label={m["teams.sendInvite"]()}
        variant="secondary"
        ref={opener}
        onPress={() => setInviting(true)}
      />
      {inviting && (
        <InviteSheet teamId={teamId} trigger={opener} onClose={() => setInviting(false)} />
      )}
    </>
  );
}

function RowsSection({
  title,
  empty,
  refusal,
  children,
}: {
  title: string;
  empty: string;
  refusal: string | undefined;
  children: ReactNode[];
}) {
  return (
    <Section title={title}>
      <InlineAlert message={refusal} />
      {children.length === 0 ? (
        <Text className="font-sans text-body font-regular text-muted-foreground">{empty}</Text>
      ) : (
        <View className="border-t border-border">{children}</View>
      )}
    </Section>
  );
}

function RequestRow({ request, pending, run }: { request: Pending; pending: boolean; run: Run }) {
  const accept = useMutation(api.joinRequests.accept);
  const reject = useMutation(api.joinRequests.reject);
  const { joinRequestId } = request;
  const name = displayName(request.user);
  const label = request.message === undefined ? name : `${name}, ${request.message}`;

  return (
    <View className="gap-2 border-b border-border py-3">
      <View accessible aria-label={label} className="gap-1">
        <UserIdentity user={request.user} />
        {request.message !== undefined && (
          <Text className="font-sans text-body font-regular text-foreground">
            {request.message}
          </Text>
        )}
      </View>
      <View className="flex-row flex-wrap gap-2">
        <View className="grow">
          <Button
            label={m["teams.acceptName"]({ name })}
            variant="secondary"
            pending={pending}
            onPress={() => void run(() => accept({ joinRequestId }))}
          />
        </View>
        <View className="grow">
          <Button
            label={m["teams.rejectName"]({ name })}
            variant="destructive-outline"
            pending={pending}
            onPress={() => void run(() => reject({ joinRequestId }))}
          />
        </View>
      </View>
    </View>
  );
}

function InviteRow({ invite, pending, run }: { invite: Pending; pending: boolean; run: Run }) {
  const cancel = useMutation(api.joinRequests.cancel);
  const { joinRequestId } = invite;

  return (
    <View className="gap-2 border-b border-border py-3">
      <UserIdentity user={invite.user} />
      <Button
        label={m["teams.cancelInviteTo"]({ name: displayName(invite.user) })}
        variant="outline"
        pending={pending}
        onPress={() => void run(() => cancel({ joinRequestId }))}
      />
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
  if (results.length === 0)
    return (
      <Text className="font-sans text-body font-regular text-muted-foreground">
        {m["teams.noInvitees"]()}
      </Text>
    );

  return (
    <View role="radiogroup" aria-label={m["teams.inviteSearch"]()} className="gap-2">
      {results.map(({ userId, displayName: name }) => {
        const checked = invitee === userId;
        return (
          <Pressable
            key={userId}
            role="radio"
            aria-label={name}
            aria-checked={checked}
            onPress={() => onPick(userId)}
            className="min-h-12 flex-row items-center gap-3 rounded-lg border border-border bg-background px-4 py-3"
          >
            <View className="size-5 items-center justify-center rounded-full border-2 border-primary">
              {checked && <View className="size-2 rounded-full bg-primary" />}
            </View>
            <Text className="shrink font-sans text-body font-semibold text-foreground">{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Finds someone to invite, picked from the search results; closes once the invite lands. */
function InviteSheet({
  teamId,
  trigger,
  onClose,
}: {
  teamId: Id<"teams">;
  trigger: RefObject<View | null>;
  onClose: () => void;
}) {
  const invite = useMutation(api.joinRequests.invite);
  const refusal = useInlineRefusal();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Id<"users"> | undefined>(undefined);
  const [message, setMessage] = useState("");
  const results = useQuery(
    api.teams.searchInvitees,
    query.trim() === "" ? "skip" : { teamId, query },
  );
  // A pick counts only while its radio is on screen, so a changed search never
  // invites someone the Captain can no longer see.
  const invitee = results?.find(({ userId }) => userId === picked)?.userId;

  const send = async () => {
    if (invitee === undefined) return;
    const trimmed = message.trim();
    if (await refusal.run(() => invite({ teamId, userId: invitee, message: trimmed || undefined })))
      onClose();
  };

  return (
    <Sheet title={m["teams.sendInvite"]()} trigger={trigger} onClose={onClose}>
      <InlineAlert message={refusal.message} />
      <Field
        label={m["teams.inviteSearch"]()}
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Invitees results={results} invitee={invitee} onPick={setPicked} />
      <MessageInput value={message} onChangeText={setMessage} />
      <Button
        label={m["teams.sendInvite"]()}
        pending={refusal.pending}
        disabledReason={invitee === undefined ? m["teams.pickInviteeFirst"]() : undefined}
        onPress={() => void send()}
      />
    </Sheet>
  );
}
