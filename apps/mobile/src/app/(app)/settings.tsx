import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { getPermissionsAsync, PermissionStatus } from "expo-notifications";
import { type ReactNode, useEffect, useState } from "react";
import { AppState, Linking, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { InlineRefusal, useInlineRefusal } from "../../components/InlineRefusal";
import { type Locale, useLocale } from "../../i18n/I18nProvider";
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

type Category = keyof FunctionReturnType<typeof api.notifications.getNotificationPreferences>;

const CATEGORIES: { category: Category; label: () => string }[] = [
  { category: "team", label: m["pushPreferences.team"] },
  { category: "review", label: m["pushPreferences.review"] },
  { category: "competition", label: m["pushPreferences.competition"] },
  { category: "roles", label: m["pushPreferences.roles"] },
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
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-6">
      <Group title={m["settings.theme"]()}>
        {THEMES.map(({ value, label }) => (
          <Choice key={value} label={label()} selected={preference === value} onPress={() => setTheme(value)} />
        ))}
      </Group>
      <Group title={m["settings.language"]()}>
        {LANGUAGES.map(({ value, label }) => (
          <Choice
            key={value}
            label={label()}
            selected={locale === value}
            disabled={pending}
            onPress={() => void chooseLanguage(value)}
          />
        ))}
        <InlineRefusal message={message} />
      </Group>
      <Group title={m["pushPreferences.heading"]()}>
        <PushPreferences />
      </Group>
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
  const allOn = CATEGORIES.every(({ category }) => prefs[category].push);

  return (
    <>
      <PreferenceSwitch
        label={m["pushPreferences.all"]()}
        value={allOn}
        write={(push) =>
          setPreferences({ categories: Object.fromEntries(CATEGORIES.map(({ category }) => [category, { push }])) })
        }
      />
      {CATEGORIES.map(({ category, label }) => (
        <PreferenceSwitch
          key={category}
          label={label()}
          value={prefs[category].push}
          write={(push) => setPreferences({ categories: { [category]: { push } } })}
        />
      ))}
      {permission === PermissionStatus.DENIED && (
        <>
          <Text className="font-sans text-muted-foreground">{m["pushPreferences.systemDenied"]()}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void Linking.openSettings()}
            className="rounded-md border border-border bg-card px-4 py-3"
          >
            <Text className="font-sans text-card-foreground">{m["pushPreferences.openSettings"]()}</Text>
          </Pressable>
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
      <View className="flex-row items-center justify-between rounded-md border border-border bg-card px-4 py-3">
        <Text className="font-sans text-card-foreground">{label}</Text>
        <Switch
          accessibilityLabel={label}
          value={value}
          disabled={pending}
          onValueChange={(next) => void run(() => write(next))}
        />
      </View>
      <InlineRefusal message={message} />
    </View>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="font-heading text-lg font-semibold text-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Choice({
  label,
  selected,
  disabled = false,
  onPress,
}: {
  label: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`rounded-md border bg-card px-4 py-3 ${selected ? "border-primary" : "border-border"}`}
    >
      <Text className="font-sans text-card-foreground">{label}</Text>
    </Pressable>
  );
}
