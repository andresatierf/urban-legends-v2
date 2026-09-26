import { api } from "@urban-legends/backend/api";
import { isLocale, m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { Stack } from "expo-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { useLocale } from "../../i18n/I18nProvider";
import { refusalMessage } from "../../session/refusal";
import { useMarkAccountDeleted } from "../../session/RootLayout";
import { useSession, useSessionAuth } from "../../session/session";

// Every screen under here needs a live User. The root guard has already checked
// Clerk; this gate waits for Convex and handles the User row.
export default function SignedInGate() {
  const session = useSession();

  switch (session.state) {
    case "loading":
    case "signedOut":
      return <FullScreenStatus>{m["common.loading"]()}</FullScreenStatus>;
    case "provisioning":
      return <Provisioning />;
    case "deleted":
      return <SignOutDeleted />;
    case "signedIn":
      return <SignedIn locale={session.viewer.user.locale} />;
  }
}

function FullScreenStatus({ children }: { children: ReactNode }) {
  return (
    <View accessibilityLiveRegion="polite" className="flex-1 items-center justify-center bg-background p-6">
      <Text className="font-sans text-muted-foreground">{children}</Text>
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
    <FullScreenStatus>{error === undefined ? m["session.settingUp"]() : refusalMessage(error)}</FullScreenStatus>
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

  return <FullScreenStatus>{m["common.loading"]()}</FullScreenStatus>;
}

// Applies the User's stored locale over the device's and the mirror (ADR-0009);
// setLocale also writes the mirror, so the next cold start opens in it.
function SignedIn({ locale: userLocale }: { locale: string | undefined }) {
  const { locale, setLocale } = useLocale();

  useEffect(() => {
    if (userLocale !== undefined && isLocale(userLocale) && userLocale !== locale) setLocale(userLocale);
  }, [userLocale, locale, setLocale]);

  return <Stack screenOptions={{ headerShown: false }} />;
}
