import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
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
    </ScrollView>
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
