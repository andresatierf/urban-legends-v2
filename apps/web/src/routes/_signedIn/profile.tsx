import { Combobox } from "@base-ui/react/combobox";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { PUSH_PREFERENCE_CATEGORIES, TIMEZONES } from "@urban-legends/domain";
import { getLocale, type Locale, m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import { type ChangeEvent, type ReactNode, useId, useMemo, useState } from "react";
import { PageHeader } from "~/components/PageHeader";
import { Refusal, useRefusal } from "~/components/Refusal";
import { Shell } from "~/components/shell/Shell";
import { Button } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { setLocale } from "~/lib/locale";
import { type SignedInViewer, useSession, useSessionAuth } from "~/lib/session";
import { readStoredTheme, setTheme, type ThemePreference } from "~/lib/theme";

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
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
        <PageHeader title={m["shell.profile"]()} />
        <div className="flex flex-col gap-1">
          <UserIdentity user={user} size="large" />
          {user.email !== undefined && (
            <p className="text-body text-muted-foreground">{user.email}</p>
          )}
        </div>
        <TimezoneField timezone={user.timezone} />
        <LanguageField />
        <ThemeField />
        <PushPreferencesField />
        <div>
          <Button variant="outline" onClick={() => void signOut()}>
            {m["profile.signOut"]()}
          </Button>
        </div>
      </div>
    </Shell>
  );
}

type ZoneItem = { zone: string | null; label: string };

const option =
  "flex cursor-default items-center rounded-sm px-2 py-1.5 text-body outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground";

// The device entry clears the stored zone, so dates follow the device again.
function TimezoneField({ timezone }: { timezone: SignedInViewer["user"]["timezone"] }) {
  const updateProfile = useMutation(api.users.updateProfile);
  const inputId = useId();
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
  const value = items.find((item) => item.zone === (timezone ?? null)) ?? items[0];
  const { refused, refuse, clear } = useRefusal();

  const pick = (item: ZoneItem | null) => {
    if (item === null || item.zone === value?.zone) return;
    clear();
    updateProfile({ timezone: item.zone }).catch(refuse);
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-body font-semibold">
        {m["profile.timezone"]()}
      </label>
      <Combobox.Root
        items={items}
        value={value}
        onValueChange={pick}
        itemToStringLabel={(item) => item.label}
        isItemEqualToValue={(item, selected) => item.zone === selected.zone}
      >
        <Combobox.Input
          id={inputId}
          className="h-9 w-full max-w-sm rounded-sm border border-input bg-transparent px-3 text-body outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
        />
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={4} align="start" className="z-50">
            <Combobox.Popup className="max-h-72 w-(--anchor-width) min-w-56 overflow-y-auto rounded-sm bg-popover p-1 text-popover-foreground shadow-elevation ring-1 ring-foreground/10">
              <Combobox.Empty className="px-2 py-1.5 text-body text-muted-foreground empty:hidden">
                {m["profile.timezoneEmpty"]()}
              </Combobox.Empty>
              <Combobox.List>
                {(item: ZoneItem) => (
                  <Combobox.Item key={item.zone ?? ""} value={item} className={option}>
                    {item.label}
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      <Refusal refused={refused} />
    </div>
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
    <div className="flex flex-col gap-2">
      <RadioGroup legend={m["profile.language"]()}>
        <Radio name="language" checked={current === "en"} onChange={() => choose("en")}>
          {m["language.en"]()}
        </Radio>
        <Radio name="language" checked={current === "pt"} onChange={() => choose("pt")}>
          {m["language.pt"]()}
        </Radio>
      </RadioGroup>
      <Refusal refused={refused} />
    </div>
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
    <RadioGroup legend={m["profile.theme"]()}>
      {THEMES.map(({ preference, label }) => (
        <Radio
          key={preference}
          name="theme"
          checked={theme === preference}
          onChange={() => choose(preference)}
        >
          {label()}
        </Radio>
      ))}
    </RadioGroup>
  );
}

// Push only: the inbox row is always written. Native checkboxes rather than a
// switch, because the master needs a mixed state and role=switch has none.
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
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-body font-semibold">{m["pushPreferences.heading"]()}</legend>
      <p className="text-body text-muted-foreground">{m["pushPreferences.hint"]()}</p>
      <Refusal refused={refused} />
      <Checkbox checked={allOn} indeterminate={mixed} onChange={setAll}>
        {m["pushPreferences.all"]()}
      </Checkbox>
      <div className="flex flex-wrap gap-4">
        {PUSH_PREFERENCE_CATEGORIES.map(({ category, label }) => (
          <Checkbox
            key={category}
            checked={prefs[category].push}
            onChange={(event) => save({ [category]: { push: event.target.checked } })}
          >
            {label()}
          </Checkbox>
        ))}
      </div>
    </fieldset>
  );
}

function RadioGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-body font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-4">{children}</div>
    </fieldset>
  );
}

function Radio({
  name,
  checked,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className="flex items-center gap-2 text-body">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="accent-primary"
      />
      {children}
    </label>
  );
}

function Checkbox({
  checked,
  indeterminate = false,
  onChange,
  children,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex items-center gap-2 text-body">
      {/* React has no indeterminate prop; an inline ref reruns on every render. */}
      <input
        type="checkbox"
        ref={(el) => {
          if (el) el.indeterminate = indeterminate;
        }}
        checked={checked}
        onChange={onChange}
        className="accent-primary"
      />
      {children}
    </label>
  );
}
