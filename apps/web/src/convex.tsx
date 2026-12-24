import { enUS, ptPT } from "@clerk/localizations";
import { ClerkProvider, useAuth } from "@clerk/react";
import { api } from "@urban-legends/backend/api";
import { getLocale, type Locale } from "@urban-legends/i18n";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { useMutation } from "~/lib/calls";
import { clerkAppearance } from "~/lib/clerkAppearance";
import { syncUserLocale } from "~/lib/locale";
import { SessionAuthContext, type UseSessionAuth, useSession } from "~/lib/session";

type Client = ComponentProps<typeof ConvexProviderWithClerk>["client"];

/**
 * The app's session providers: Convex authenticated through `useAuth`, which
 * screens also read through `useSessionAuth()`. Production passes Clerk's hook
 * (`ClerkConvexProviders`); screen tests pass a convex-test client and a fake.
 */
export function SessionProviders({
  client,
  useAuth,
  children,
}: {
  client: Client;
  useAuth: UseSessionAuth;
  children: ReactNode;
}) {
  return (
    <SessionAuthContext.Provider value={useAuth}>
      <ConvexProviderWithClerk client={client} useAuth={useAuth}>
        <LocaleSync />
        {children}
      </ConvexProviderWithClerk>
    </SessionAuthContext.Provider>
  );
}

// Applies the signed-in User's stored locale over the cookie mirror (ADR-0009).
// A User with none yet gets this page's locale stored on them instead, once per
// User: the ref keeps StrictMode's second effect run from writing twice.
function LocaleSync() {
  const session = useSession();
  const updateProfile = useMutation(api.users.updateProfile);
  const written = useRef<string | null>(null);
  const user = session.state === "signedIn" ? session.viewer.user : undefined;
  const userId = user?._id;
  const locale = user?.locale;

  useEffect(() => {
    if (userId === undefined) return;
    if (locale !== undefined) {
      syncUserLocale(locale);
      return;
    }
    if (written.current === userId) return;
    written.current = userId;
    updateProfile({ locale: getLocale() }).catch((error: unknown) =>
      console.error("storing the locale failed", error),
    );
  }, [userId, locale, updateProfile]);

  return null;
}

function publishableKey(): string {
  const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;
  if (!key) {
    throw new Error(
      "VITE_CLERK_PUBLISHABLE_KEY is not set. Copy apps/web/.env.example to apps/web/.env.local and paste the publishable key from the Clerk dashboard.",
    );
  }
  return key;
}

function createClient() {
  const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
  if (!url) {
    throw new Error(
      "VITE_CONVEX_URL is not set. Copy apps/web/.env.example to apps/web/.env.local and paste the CONVEX_URL from packages/backend/.env.local.",
    );
  }
  return new ConvexReactClient(url);
}

// Clerk's strings per app locale, PT being European Portuguese. A locale change
// reloads the page (ADR-0010), so reading the locale on render is enough.
const clerkLocalizations: Record<Locale, typeof enUS> = { en: enUS, pt: ptPT };

/** Production's providers: Clerk, then the Convex client authenticated through it. */
export function ClerkConvexProviders({ children }: { children: ReactNode }) {
  // One client per provider instance, created on first render rather than at module
  // load so a missing URL surfaces as a readable error instead of a 500 at import time.
  const [client] = useState(createClient);
  return (
    <ClerkProvider
      publishableKey={publishableKey()}
      afterSignOutUrl="/"
      appearance={clerkAppearance}
      localization={clerkLocalizations[getLocale()]}
    >
      <SessionProviders client={client} useAuth={useAuth}>
        {children}
      </SessionProviders>
    </ClerkProvider>
  );
}
