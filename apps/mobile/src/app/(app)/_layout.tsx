import { api } from "@urban-legends/backend/api";
import { isLocale, m } from "@urban-legends/i18n";
import { type ErrorBoundaryProps, Stack } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ScrollView } from "react-native";
import {
  SelectedCompetitionProvider,
  useSelectedCompetition,
} from "../../competition/SelectedCompetitionProvider";
import { Button } from "../../components/Button";
import { InlineAlert } from "../../components/InlineAlert";
import { HeaderCancel } from "../../forms/Form";
import { Loading } from "../../components/Loading";
import { useLocale } from "../../i18n/I18nProvider";
import { useMutation } from "../../lib/calls";
import { usePushBridge, usePushRegistration } from "../../notifications/push";
import { refusalMessage } from "../../session/refusal";
import { useMarkAccountDeleted } from "../../session/RootLayout";
import { useSession, useSessionAuth } from "../../session/session";
import { useHeaderOptions } from "../../shell/headerOptions";
import { useTelemetry } from "../../telemetry/TelemetryProvider";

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
      return <Loading />;
  }
}

// A render error anywhere under (app): expo-router shows this in place of the layout.
// Every one goes to telemetry, which turns away the refusals the app expects.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const telemetry = useTelemetry();
  useEffect(() => void telemetry.captureException(error), [telemetry, error]);

  return (
    <ScrollView className="bg-background" contentContainerClassName="grow justify-center gap-4 p-6">
      <InlineAlert message={refusalMessage(error)} />
      <Button label={m["common.retry"]()} onPress={() => void retry()} />
    </ScrollView>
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
    ensureCurrent({}).catch((error: unknown) => setError(error));
  }, [ensureCurrent]);

  return (
    <Loading>{error === undefined ? m["session.settingUp"]() : refusalMessage(error)}</Loading>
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

  return <Loading />;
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
  const pushed = { headerShown: true, ...useHeaderOptions() };
  // A page form: a modal screen with Cancel at the top left.
  const form = { ...pushed, presentation: "modal" as const, headerLeft: () => <HeaderCancel /> };
  // A dialog-sized form: a Sheet over the screen it was opened from.
  const sheet = { presentation: "transparentModal" as const, animation: "none" as const };

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={competition !== null}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="entries/[entryId]" options={{ ...pushed, title: m["shell.entry"]() }} />
        <Stack.Screen name="entries/new" options={{ ...form, title: m["entry.record"]() }} />
        <Stack.Screen
          name="entries/[entryId]/fulfil"
          options={{ ...form, title: m["shell.fulfilParticipation"]() }}
        />
        <Stack.Screen
          name="entries/[entryId]/edit"
          options={{ ...form, title: m["entry.editTitle"]() }}
        />
        <Stack.Screen
          name="evidence/[evidenceId]"
          options={{ ...form, title: m["entry.evidence"]() }}
        />
        <Stack.Screen
          name="missions/[missionId]"
          options={{ ...pushed, title: m["shell.mission"]() }}
        />
        <Stack.Screen
          name="missions/[missionId]/claim"
          options={{ ...form, title: m["mission.claim"]() }}
        />
        <Stack.Screen
          name="claims/[claimId]"
          options={{ ...pushed, title: m["shell.missionClaim"]() }}
        />
        <Stack.Screen
          name="claims/[claimId]/edit"
          options={{ ...form, title: m["missionClaim.edit"]() }}
        />
        <Stack.Screen name="teams/[teamId]" options={{ ...pushed, title: m["shell.team"]() }} />
        <Stack.Screen name="teams/new" options={sheet} />
        <Stack.Screen name="team/edit" options={sheet} />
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
