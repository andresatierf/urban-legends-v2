import { ConvexProviderWithClerk } from "convex/react-clerk";
import type { ComponentProps, ReactNode } from "react";
import { SessionAuthContext, type UseSessionAuth } from "./session";

type Client = ComponentProps<typeof ConvexProviderWithClerk>["client"];

/**
 * The app's session providers: Convex authenticated through `useAuth`, which
 * screens also read through `useSessionAuth()`. Production passes Clerk's hook
 * (`ClerkConvexProviders`); screen tests pass a convex-test client and a fake.
 * The User's stored locale is applied by the (app) gate, inside I18nProvider.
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
        {children}
      </ConvexProviderWithClerk>
    </SessionAuthContext.Provider>
  );
}
