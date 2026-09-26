import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { ConvexReactClient } from "convex/react";
import { type ReactNode, useState } from "react";
import { SessionProviders } from "./SessionProviders";

// Both are read by static `process.env.EXPO_PUBLIC_*` access: Expo inlines only that
// exact form into the bundle.
function publishableKey(): string {
  const key = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error(
      "EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is not set. Copy apps/mobile/.env.example to apps/mobile/.env.local and paste the publishable key from the Clerk dashboard.",
    );
  }
  return key;
}

function createClient() {
  const url = process.env.EXPO_PUBLIC_CONVEX_URL;
  if (!url) {
    throw new Error(
      "EXPO_PUBLIC_CONVEX_URL is not set. Copy apps/mobile/.env.example to apps/mobile/.env.local and paste the CONVEX_URL from packages/backend/.env.local.",
    );
  }
  return new ConvexReactClient(url, { unsavedChangesWarning: false });
}

/**
 * Production's providers: Clerk, with the session kept in the secure store so it
 * survives a restart, then the Convex client authenticated through it.
 */
export function ClerkConvexProviders({ children }: { children: ReactNode }) {
  // One client per provider instance, created on first render rather than at module
  // load so a missing URL surfaces as a readable error.
  const [client] = useState(createClient);
  return (
    <ClerkProvider publishableKey={publishableKey()} tokenCache={tokenCache}>
      <SessionProviders client={client} useAuth={useAuth}>
        {children}
      </SessionProviders>
    </ClerkProvider>
  );
}
