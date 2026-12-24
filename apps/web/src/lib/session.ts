import { api } from "@urban-legends/backend/api";
import { type SessionState, sessionState } from "@urban-legends/domain";
import { useConvexAuth, useQuery } from "convex/react";
import type { ConvexProviderWithClerk } from "convex/react-clerk";
import type { FunctionReturnType } from "convex/server";
import { type ComponentProps, createContext, useContext } from "react";

/**
 * What the app reads from Clerk's `useAuth`: the fields `ConvexProviderWithClerk`
 * needs, plus `signOut` and the Clerk user id. Screens read it through `useSessionAuth()`, never from
 * Clerk directly, so screen tests can hand in a fake without a ClerkProvider.
 */
export type SessionAuth = ReturnType<ComponentProps<typeof ConvexProviderWithClerk>["useAuth"]> & {
  userId: string | null | undefined;
  signOut: (options?: { redirectUrl?: string }) => Promise<unknown>;
};

export type UseSessionAuth = () => SessionAuth;

export const SessionAuthContext = createContext<UseSessionAuth | null>(null);

export function useSessionAuth(): SessionAuth {
  const useAuth = useContext(SessionAuthContext);
  if (useAuth === null) throw new Error("useSessionAuth must be used inside SessionProviders.");
  return useAuth();
}

type Viewer = FunctionReturnType<typeof api.users.viewer>;

export type SignedInViewer = Extract<Viewer, { session: "signedIn" }>;

/** Who is signed in (`sessionState`). `viewer` is only asked once Convex holds the token. */
export function useSession(): SessionState<Viewer> {
  const { isLoaded, isSignedIn } = useSessionAuth();
  const convex = useConvexAuth();
  const viewer = useQuery(api.users.viewer, convex.isAuthenticated ? {} : "skip");
  return sessionState({
    authLoaded: isLoaded,
    signedIn: isSignedIn,
    convexLoading: convex.isLoading,
    viewer,
  });
}
