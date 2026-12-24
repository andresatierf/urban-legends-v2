import { api } from "@urban-legends/backend/api";
import { PUSH_PREFERENCE_CATEGORIES } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { getPermissionsAsync, PermissionStatus } from "expo-notifications";
import { useEffect, useState } from "react";
import { AppState, Linking, ScrollView, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { RadioGroup } from "../../components/Choice";
import { Switch } from "../../components/Switch";
import { InlineAlert, useInlineRefusal } from "../../components/InlineAlert";
import { type Locale, useLocale } from "../../i18n/I18nProvider";
import { useMutation } from "../../lib/calls";
import { type ThemePreference, useTheme } from "../../theme/ThemeProvider";

const THEMES: { value: ThemePreference; label: () => string }[] = [
  { value: "light", label: m["settings.themeLight"] },
  { value: "dark", label: m["settings.themeDark"] },
  { value: "system", label: m["settings.themeSystem"] },
];

// Each language is named in itself, so it can be found from either one.
const LANGUAGES: { value: Locale; label: () => string }[] = [
  { value: "en", label: m["settings.languageEn"] },
  { value: "pt", label: m["settings.languagePt"] },
];

export default function Settings() {
  const { preference, setTheme } = useTheme();
  const { locale, setLocale } = useLocale();
  const updateProfile = useMutation(api.users.updateProfile);
  const { message, pending, run } = useInlineRefusal();

  // The theme is this device's alone, so it applies at once. The language follows
  // the User across devices: it applies only once the backend has stored it.
  const chooseLanguage = async (next: Locale) => {
    if (await run(() => updateProfile({ locale: next }))) setLocale(next);
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-8 p-6">
      <RadioGroup
        heading
        label={m["settings.theme"]()}
        options={THEMES.map(({ value, label }) => ({ value, label: label() }))}
        value={preference}
        onChange={setTheme}
      />
      <RadioGroup
        heading
        label={m["settings.language"]()}
        options={LANGUAGES.map(({ value, label }) => ({ value, label: label() }))}
        value={locale}
        pending={pending}
        onChange={(next) => void chooseLanguage(next)}
      >
        <InlineAlert message={message} />
      </RadioGroup>
      <View className="gap-3">
        <Text role="heading" className="font-sans text-title font-semibold text-foreground">
          {m["pushPreferences.heading"]()}
        </Text>
        <PushPreferences />
      </View>
    </ScrollView>
  );
}

// Push only: the inbox row is always written. Every value is the server's, so a
// refused write leaves its switch where it was. The OS permission only adds a line:
// the switches stay editable, since they are the User's choice on every device.
function PushPreferences() {
  const prefs = useQuery(api.notifications.getNotificationPreferences);
  const setPreferences = useMutation(api.notifications.setNotificationPreferences);
  const permission = useNotificationPermission();

  if (prefs === undefined) return null;
  const allOn = PUSH_PREFERENCE_CATEGORIES.every(({ category }) => prefs[category].push);

  return (
    <>
      <PreferenceSwitch
        label={m["pushPreferences.all"]()}
        value={allOn}
        write={(push) =>
          setPreferences({
            categories: Object.fromEntries(
              PUSH_PREFERENCE_CATEGORIES.map(({ category }) => [category, { push }]),
            ),
          })
        }
      />
      {PUSH_PREFERENCE_CATEGORIES.map(({ category, label }) => (
        <PreferenceSwitch
          key={category}
          label={label()}
          value={prefs[category].push}
          write={(push) => setPreferences({ categories: { [category]: { push } } })}
        />
      ))}
      {permission === PermissionStatus.DENIED && (
        <>
          <Text className="font-sans text-body font-regular text-muted-foreground">
            {m["pushPreferences.systemDenied"]()}
          </Text>
          <Button
            variant="secondary"
            label={m["pushPreferences.openSettings"]()}
            onPress={() => void Linking.openSettings()}
          />
        </>
      )}
    </>
  );
}

// Read again whenever the app comes back to the foreground, so the denied line
// clears once the User has allowed notifications in the system settings.
function useNotificationPermission(): PermissionStatus | undefined {
  const [status, setStatus] = useState<PermissionStatus>();

  useEffect(() => {
    let mounted = true;
    const read = () =>
      void getPermissionsAsync().then((permission) => {
        if (mounted) setStatus(permission.status);
      });
    read();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") read();
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return status;
}

function PreferenceSwitch({
  label,
  value,
  write,
}: {
  label: string;
  value: boolean;
  write: (next: boolean) => Promise<unknown>;
}) {
  const { message, pending, run } = useInlineRefusal();

  return (
    <View className="gap-1">
      <View className="min-h-12 flex-row items-center gap-3">
        <Text aria-hidden className="flex-1 font-sans text-body font-regular text-foreground">
          {label}
        </Text>
        <Switch
          aria-label={label}
          aria-busy={pending}
          value={value}
          disabled={pending}
          onValueChange={(next) => void run(() => write(next))}
        />
      </View>
      <InlineAlert message={message} />
    </View>
  );
}
