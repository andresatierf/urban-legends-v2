import { api } from "@urban-legends/backend/api";
import { TIMEZONES } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { getCalendars } from "expo-localization";
import { useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Button, ButtonLink } from "../../components/Button";
import { RadioGroup } from "../../components/Choice";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { Field } from "../../components/Field";
import { InlineAlert, useInlineRefusal } from "../../components/InlineAlert";
import { Loading } from "../../components/Loading";
import { UserIdentity } from "../../components/UserIdentity";
import { useBoundedMutation, useMutation } from "../../lib/calls";
import { useSession, useSessionAuth } from "../../session/session";

const MAX_MATCHES = 20;
// How long signing out waits for the push token to go on a connection that does not answer.
const TOKEN_REMOVAL_TIMEOUT_MS = 2000;
// The device zone's option; the stored zone is `null` while it is chosen.
const DEVICE = "device";

export default function Profile() {
  const session = useSession();
  // The (app) gate renders this only for a signed-in User.
  if (session.state !== "signedIn") return <Loading />;
  const { user } = session.viewer;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-8 p-6"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <View className="gap-3">
        <UserIdentity user={user} />
        {user.email !== undefined && (
          <View className="gap-1">
            <Text className="font-sans text-body font-semibold text-foreground">
              {m["profile.email"]()}
            </Text>
            <Text className="font-sans text-body font-regular text-muted-foreground">
              {user.email}
            </Text>
          </View>
        )}
      </View>
      <TimezonePicker timezone={user.timezone} />
      <View className="gap-3">
        <ButtonLink href="/settings" label={m["shell.settings"]()} />
        <ButtonLink href="/switch-competition" label={m["shell.switchCompetition"]()} />
      </View>
      <SignOutButton />
    </ScrollView>
  );
}

// The zone personal timestamps are shown in, as radios: the device's (chosen
// while none is stored), the stored one, and the zones a search finds. The
// device zone is only a label and is never submitted, since V8 can report a
// legacy name the domain list leaves out.
function TimezonePicker({ timezone }: { timezone: string | undefined }) {
  const updateProfile = useMutation(api.users.updateProfile);
  const { message, pending, run } = useInlineRefusal();
  const [query, setQuery] = useState("");
  const zones = [...(timezone === undefined ? [] : [timezone]), ...matchingTimezones(query)];

  const choose = async (next: string) => {
    const zone = next === DEVICE ? null : next;
    if (await run(() => updateProfile({ timezone: zone }))) setQuery("");
  };

  return (
    <RadioGroup
      heading
      label={m["profile.timezone"]()}
      options={[
        { value: DEVICE, label: m["profile.deviceTimezone"]({ zone: deviceTimezone() }) },
        ...[...new Set(zones)].map((zone) => ({ value: zone, label: zone })),
      ]}
      value={timezone ?? DEVICE}
      pending={pending}
      onChange={(next) => void choose(next)}
      before={
        <Field
          label={m["profile.searchTimezones"]()}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
      }
    >
      <InlineAlert message={message} />
    </RadioGroup>
  );
}

function deviceTimezone(): string {
  return getCalendars()[0]?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
}

// Case-insensitive, with `_` read as a space, so "new york" finds America/New_York.
function matchingTimezones(query: string): string[] {
  const normalize = (text: string) => text.toLowerCase().replaceAll("_", " ");
  const needle = normalize(query).trim();
  if (needle === "") return [];
  return TIMEZONES.filter((zone) => normalize(zone).includes(needle)).slice(0, MAX_MATCHES);
}

// Asks first in a ConfirmSheet. The device's token goes first, while the User
// can still be named; failing to remove it never keeps anyone signed in, nor does being offline.
function SignOutButton() {
  const { signOut } = useSessionAuth();
  const removePushToken = useBoundedMutation(
    api.notifications.removePushToken,
    TOKEN_REMOVAL_TIMEOUT_MS,
  );
  const [confirming, setConfirming] = useState(false);
  const opener = useRef<View>(null);

  const signOutHere = async () => {
    await removePushToken({}).catch(() => {});
    await signOut();
  };

  return (
    <>
      <Button
        variant="destructive-outline"
        label={m["profile.signOut"]()}
        ref={opener}
        onPress={() => setConfirming(true)}
      />
      {confirming && (
        <ConfirmSheet
          trigger={opener}
          title={m["profile.signOutConfirm"]()}
          body={m["profile.signOutBody"]()}
          confirmLabel={m["profile.signOut"]()}
          onConfirm={signOutHere}
          onClose={() => setConfirming(false)}
        />
      )}
    </>
  );
}
