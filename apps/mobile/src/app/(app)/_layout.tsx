import { api } from "@urban-legends/backend/api";
import { isLocale, m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { type ErrorBoundaryProps, Stack } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
  SelectedCompetitionProvider,
  useSelectedCompetition,
} from "../../competition/SelectedCompetitionProvider";
import { LoadingView } from "../../components/LoadingView";
import { useLocale } from "../../i18n/I18nProvider";
import { usePushBridge, usePushRegistration } from "../../notifications/push";
import { refusalMessage } from "../../session/refusal";
import { useMarkAccountDeleted } from "../../session/RootLayout";
import { useSession, useSessionAuth } from "../../session/session";
import { useThemeColors } from "../../theme/colors";

// Every screen under here needs a live User. The root guard has already checked
// Clerk; this gate waits for Convex and handles the User row.
export default function SignedInGate() {
  const session = useSession();

  switch (session.state) {
    case "provisioning":
      return <Provisioning />;
    case "deleted":
      return <SignOutDeleted />;
    case "signedIn":
      return <SignedIn locale={session.viewer.user.locale} />;
    // Loading, and signed out while the root guard sends the viewer to sign-in.
    default:
      return <LoadingView />;
  }
}

// A render error anywhere under (app): expo-router shows this in place of the layout.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background p-6">
      <Text
        accessibilityLiveRegion="polite"
        className="text-center font-sans font-regular text-foreground"
      >
        {refusalMessage(error)}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => void retry()}
        className="rounded-lg bg-primary px-4 py-3"
      >
        <Text className="font-sans font-semibold text-primary-foreground">
          {m["common.retry"]()}
        </Text>
      </Pressable>
    </View>
  );
}

// Signed in to Clerk with no User row yet: create it rather than wait for the
// webhook. The ref keeps StrictMode's second effect run from calling twice.
function Provisioning() {
  const ensureCurrent = useMutation(api.users.ensureCurrent);
  const called = useRef(false);
  const [error, setError] = useState<unknown>(undefined);

  useEffect(() => {
    if (called.current) return;
    called.current = true;
    ensureCurrent().catch((error: unknown) => setError(error));
  }, [ensureCurrent]);

  return (
    <LoadingView>
      {error === undefined ? m["session.settingUp"]() : refusalMessage(error)}
    </LoadingView>
  );
}

// The User was deleted while still signed in to Clerk. Mark it first: once signed
// out, the root guards would otherwise send them to sign-in.
function SignOutDeleted() {
  const markAccountDeleted = useMarkAccountDeleted();
  const { signOut } = useSessionAuth();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    markAccountDeleted();
    void signOut();
  }, [markAccountDeleted, signOut]);

  return <LoadingView />;
}

// Applies the User's stored locale over the device's and the mirror (ADR-0009);
// setLocale also writes the mirror, so the next cold start opens in it.
function SignedIn({ locale: userLocale }: { locale: string | undefined }) {
  const { locale, setLocale, ready } = useLocale();
  const updateProfile = useMutation(api.users.updateProfile);
  const stored = useRef(false);
  usePushRegistration();

  useEffect(() => {
    if (userLocale !== undefined && isLocale(userLocale) && userLocale !== locale)
      setLocale(userLocale);
  }, [userLocale, locale, setLocale]);

  // A User with no locale yet (a first sign-in) takes the one the app opened in.
  // It waits for the restore: a pt mirror would otherwise remount this gate, and
  // lose the ref, after it had already stored the default en. A failed write is
  // left for the next launch to retry.
  useEffect(() => {
    if (!ready || userLocale !== undefined || stored.current) return;
    stored.current = true;
    updateProfile({ locale }).catch(() => {});
  }, [ready, userLocale, locale, updateProfile]);

  return (
    <SelectedCompetitionProvider>
      <ShellNavigator />
    </SelectedCompetitionProvider>
  );
}

// The selected Competition's tabs, or No competition open when there is none.
// Profile and Switch competition stay outside both guards: No competition open
// links to them. A tapped push is routed from here: it needs the selected
// Competition, and a signed-out launch never gets this far to consume it.
function ShellNavigator() {
  usePushBridge();
  const { competition } = useSelectedCompetition();
  const colors = useThemeColors();
  const pushed = {
    headerShown: true,
    headerStyle: { backgroundColor: colors["--background"] },
    headerTintColor: colors["--foreground"],
  };

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={competition !== null}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="entries/[entryId]" options={{ ...pushed, title: m["shell.entry"]() }} />
        <Stack.Screen
          name="entries/new"
          options={{ ...pushed, presentation: "modal", title: m["entry.record"]() }}
        />
        <Stack.Screen
          name="entries/[entryId]/fulfil"
          options={{ ...pushed, presentation: "modal", title: m["shell.fulfilParticipation"]() }}
        />
        <Stack.Screen
          name="entries/[entryId]/edit"
          options={{ ...pushed, presentation: "modal", title: m["entry.editTitle"]() }}
        />
        <Stack.Screen
          name="evidence/[evidenceId]"
          options={{ ...pushed, presentation: "modal", title: m["entry.evidence"]() }}
        />
        <Stack.Screen
          name="missions/[missionId]"
          options={{ ...pushed, title: m["shell.mission"]() }}
        />
        <Stack.Screen
          name="missions/[missionId]/claim"
          options={{ ...pushed, presentation: "modal", title: m["mission.claim"]() }}
        />
        <Stack.Screen
          name="claims/[claimId]"
          options={{ ...pushed, title: m["shell.missionClaim"]() }}
        />
        <Stack.Screen
          name="claims/[claimId]/edit"
          options={{ ...pushed, presentation: "modal", title: m["missionClaim.edit"]() }}
        />
        <Stack.Screen name="teams/[teamId]" options={{ ...pushed, title: m["shell.team"]() }} />
        <Stack.Screen
          name="teams/new"
          options={{ ...pushed, presentation: "modal", title: m["teams.newTitle"]() }}
        />
        <Stack.Screen
          name="team/edit"
          options={{ ...pushed, presentation: "modal", title: m["teams.edit"]() }}
        />
      </Stack.Protected>
      <Stack.Protected guard={competition === null}>
        <Stack.Screen name="no-competition" />
      </Stack.Protected>
      <Stack.Screen name="profile" options={{ ...pushed, title: m["shell.profile"]() }} />
      <Stack.Screen name="settings" options={{ ...pushed, title: m["shell.settings"]() }} />
      <Stack.Screen
        name="switch-competition"
        options={{ ...pushed, title: m["shell.switchCompetition"]() }}
      />
      <Stack.Screen name="inbox" options={{ ...pushed, title: m["shell.inbox"]() }} />
    </Stack>
  );
}
