import { api } from "@urban-legends/backend/api";
import { TIMEZONES } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { getCalendars } from "expo-localization";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { InlineRefusal, useInlineRefusal } from "../../components/InlineRefusal";
import { LinkButton } from "../../components/LinkButton";
import { LoadingView } from "../../components/LoadingView";
import { UserIdentity } from "../../components/UserIdentity";
import { useSession, useSessionAuth } from "../../session/session";

const MAX_MATCHES = 20;

export default function Profile() {
  const session = useSession();
  // The (app) gate renders this only for a signed-in User.
  if (session.state !== "signedIn") return <LoadingView />;
  const { user } = session.viewer;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-6 p-6"
      keyboardShouldPersistTaps="handled"
    >
      <View className="gap-3">
        <UserIdentity user={user} />
        {user.email !== undefined && (
          <View className="gap-1">
            <Text className="font-sans font-semibold text-foreground">{m["profile.email"]()}</Text>
            <Text className="font-sans font-regular text-muted-foreground">{user.email}</Text>
          </View>
        )}
      </View>
      <TimezonePicker timezone={user.timezone} />
      <View className="gap-3">
        <LinkButton href="/settings" label={m["shell.settings"]()} />
        <LinkButton href="/switch-competition" label={m["shell.switchCompetition"]()} />
      </View>
      <SignOutButton />
    </ScrollView>
  );
}

// The zone personal timestamps are shown in: the stored one, or the device's when
// none is stored. The device zone is only a label and is never submitted, since
// V8 can report a legacy name the domain list leaves out.
function TimezonePicker({ timezone }: { timezone: string | undefined }) {
  const updateProfile = useMutation(api.users.updateProfile);
  const { message, pending, run } = useInlineRefusal();
  const [query, setQuery] = useState("");
  const deviceLabel = m["profile.deviceTimezone"]({ zone: deviceTimezone() });

  const choose = async (next: string | null) => {
    if (await run(() => updateProfile({ timezone: next }))) setQuery("");
  };

  const option = (label: string, value: string | null) => {
    const selected = (timezone ?? null) === value;
    return (
      <Pressable
        key={value ?? "device"}
        accessibilityRole="button"
        accessibilityState={{ selected, disabled: pending }}
        disabled={pending}
        onPress={() => void choose(value)}
        className={`rounded-lg border bg-card px-4 py-3 ${selected ? "border-primary" : "border-border"}`}
      >
        <Text className="font-sans font-regular text-card-foreground">{label}</Text>
      </Pressable>
    );
  };

  return (
    <View className="gap-3">
      <Text
        accessibilityRole="header"
        className="font-sans text-title font-semibold text-foreground"
      >
        {m["profile.timezone"]()}
      </Text>
      <Text testID="timezone-current" className="font-sans font-regular text-muted-foreground">
        {timezone ?? deviceLabel}
      </Text>
      <TextInput
        accessibilityLabel={m["profile.searchTimezones"]()}
        placeholder={m["profile.searchTimezones"]()}
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        autoCorrect={false}
        className="rounded-lg border border-input bg-background px-3 py-2 font-sans font-regular text-foreground"
      />
      <InlineRefusal message={message} />
      <View className="gap-2">
        {option(deviceLabel, null)}
        {matchingTimezones(query).map((zone) => option(zone, zone))}
      </View>
    </View>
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

// The device's token goes first, while the User can still be named. Failing to
// remove it never keeps anyone signed in.
function SignOutButton() {
  const { signOut } = useSessionAuth();
  const removePushToken = useMutation(api.notifications.removePushToken);

  const signOutHere = async () => {
    await removePushToken({}).catch(() => {});
    await signOut();
  };

  const confirm = () =>
    Alert.alert(m["profile.signOutConfirm"](), undefined, [
      { text: m["common.cancel"](), style: "cancel" },
      { text: m["profile.signOut"](), style: "destructive", onPress: () => void signOutHere() },
    ]);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={confirm}
      className="items-center rounded-lg border border-destructive px-4 py-3"
    >
      <Text className="font-sans font-semibold text-destructive">{m["profile.signOut"]()}</Text>
    </Pressable>
  );
}
