import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { PUSH_PREFERENCE_CATEGORIES, TIMEZONES } from "@urban-legends/domain";
import { getLocale, type Locale, m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { FormSection } from "~/components/FormSection";
import { PageHeader } from "~/components/PageHeader";
import { Shell } from "~/components/shell/Shell";
import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";
import { Combobox } from "~/components/ui/combobox";
import { Field } from "~/components/ui/field";
import { Radio, RadioGroup } from "~/components/ui/radio-group";
import { UserIdentity } from "~/components/UserIdentity";
import { useMutation } from "~/lib/calls";
import { setLocale } from "~/lib/locale";
import { type SignedInViewer, useSession, useSessionAuth } from "~/lib/session";
import { readStoredTheme, setTheme, type ThemePreference } from "~/lib/theme";
import { useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";

export const Route = createFileRoute("/_signedIn/profile")({
  component: Profile,
});

// No profile value is held in state: the controls read the viewer and the
// locale, so a refused save snaps them back by itself. Theme is the exception,
// being this device's own (ADR-0008).
function Profile() {
  const session = useSession();
  const { signOut } = useSessionAuth();
  // The signed-in gate renders this route for a signed-in session only.
  if (session.state !== "signedIn") return null;
  const { user } = session.viewer;

  return (
    <Shell>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
        <PageHeader title={m["shell.profile"]()} />
        <div className="flex flex-col gap-1">
          <UserIdentity user={user} size="large" />
          {user.email !== undefined && (
            <p className="text-body text-muted-foreground">{user.email}</p>
          )}
        </div>
        <FormSection
          title={m["profile.section.display"]()}
          reason={m["profile.section.displayReason"]()}
        >
          <TimezoneField timezone={user.timezone} />
          <LanguageField />
          <ThemeField />
        </FormSection>
        <FormSection title={m["pushPreferences.heading"]()} reason={m["pushPreferences.hint"]()}>
          <PushPreferencesField />
        </FormSection>
        <div className="border-t border-border pt-6">
          <Button variant="outline" onClick={() => void signOut()}>
            {m["profile.signOut"]()}
          </Button>
        </div>
      </div>
    </Shell>
  );
}

type ZoneItem = { zone: string | null; label: string };

// The device entry clears the stored zone, so dates follow the device again.
function TimezoneField({ timezone }: { timezone: SignedInViewer["user"]["timezone"] }) {
  const updateProfile = useMutation(api.users.updateProfile);
  const items = useMemo<ZoneItem[]>(
    () => [
      {
        zone: null,
        label: m["profile.deviceTimezone"]({
          zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      },
      ...TIMEZONES.map((zone) => ({ zone, label: zone })),
    ],
    [],
  );
  const value = items.find((item) => item.zone === (timezone ?? null)) ?? items[0]!;
  const { refused, refuse, clear } = useRefusal();

  const pick = (item: ZoneItem) => {
    if (item.zone === value.zone) return;
    clear();
    updateProfile({ timezone: item.zone }).catch(refuse);
  };

  return (
    <Field label={m["profile.timezone"]()}>
      <Combobox
        items={items}
        value={value}
        onValueChange={pick}
        itemToStringLabel={(item) => item.label}
        isItemEqualToValue={(item, selected) => item.zone === selected.zone}
        itemKey={(item) => item.zone ?? ""}
        empty={m["profile.timezoneEmpty"]()}
      />
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
    </Field>
  );
}

// Saved on the User before the reload, so the next page, and every other
// device, opens in it (ADR-0009).
function LanguageField() {
  const updateProfile = useMutation(api.users.updateProfile);
  const current = getLocale();
  const { refused, refuse, clear } = useRefusal();

  const choose = (locale: Locale) => {
    clear();
    updateProfile({ locale }).then(() => setLocale(locale), refuse);
  };

  return (
    <Field label={m["profile.language"]()} group>
      <RadioGroup value={current} onValueChange={choose} className="flex-row flex-wrap gap-4">
        <Radio value="en" label={m["language.en"]()} />
        <Radio value="pt" label={m["language.pt"]()} />
      </RadioGroup>
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
    </Field>
  );
}

const THEMES: { preference: ThemePreference; label: () => string }[] = [
  { preference: "light", label: m["theme.light"] },
  { preference: "dark", label: m["theme.dark"] },
  { preference: "system", label: m["theme.system"] },
];

function ThemeField() {
  const [theme, setThemeState] = useState(readStoredTheme);

  const choose = (preference: ThemePreference) => {
    setThemeState(preference);
    setTheme(preference);
  };

  return (
    <Field label={m["profile.theme"]()} group>
      <RadioGroup value={theme} onValueChange={choose} className="flex-row flex-wrap gap-4">
        {THEMES.map(({ preference, label }) => (
          <Radio key={preference} value={preference} label={label()} />
        ))}
      </RadioGroup>
    </Field>
  );
}

// Push only: the inbox row is always written. Checkboxes rather than a switch,
// because the master needs a mixed state and role=switch has none.
function PushPreferencesField() {
  const prefs = useQuery(api.notifications.getNotificationPreferences);
  const setPreferences = useMutation(api.notifications.setNotificationPreferences);
  const { refused, refuse, clear } = useRefusal();

  if (prefs === undefined) return <fieldset />;
  const on = PUSH_PREFERENCE_CATEGORIES.filter(({ category }) => prefs[category].push).length;
  const allOn = on === PUSH_PREFERENCE_CATEGORIES.length;
  const mixed = on > 0 && !allOn;

  const setAll = () => {
    const categories = Object.fromEntries(
      PUSH_PREFERENCE_CATEGORIES.map(({ category }) => [category, { push: !allOn }]),
    );
    save(categories);
  };
  const save = (categories: Parameters<typeof setPreferences>[0]["categories"]) => {
    clear();
    setPreferences({ categories }).catch(refuse);
  };

  return (
    // The section's h2 shows the name; the legend gives it to the group.
    <fieldset className="flex flex-col gap-2">
      <legend className="sr-only">{m["pushPreferences.heading"]()}</legend>
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      <Checkbox checked={allOn} indeterminate={mixed} onCheckedChange={setAll}>
        {m["pushPreferences.all"]()}
      </Checkbox>
      <div className="flex flex-wrap gap-4">
        {PUSH_PREFERENCE_CATEGORIES.map(({ category, label }) => (
          <Checkbox
            key={category}
            checked={prefs[category].push}
            onCheckedChange={(push) => save({ [category]: { push } })}
          >
            {label()}
          </Checkbox>
        ))}
      </div>
    </fieldset>
  );
}
