import { api } from "@urban-legends/backend/api";
import { useConvexAuth, useQuery } from "convex/react";
import type { ConvexProviderWithClerk } from "convex/react-clerk";
import type { FunctionReturnType } from "convex/server";
import { type ComponentProps, createContext, useContext } from "react";

/**
 * What the app reads from Clerk's `useAuth`: the fields `ConvexProviderWithClerk`
 * needs, plus `signOut`. Screens read it through `useSessionAuth()`, never from
 * Clerk directly, so screen tests can hand in a fake without a ClerkProvider.
 */
export type SessionAuth = ReturnType<ComponentProps<typeof ConvexProviderWithClerk>["useAuth"]> & {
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

export type Session =
  | { state: "loading" | "signedOut" | "provisioning" | "deleted" }
  | { state: "signedIn"; viewer: SignedInViewer };

/**
 * Who is signed in, from Clerk first and then Convex. `viewer` is only asked once
 * Convex holds the token, so a signed-in page never flashes the anonymous
 * `signedOut` answer on the way.
 */
export function useSession(): Session {
  const { isLoaded, isSignedIn } = useSessionAuth();
  const convex = useConvexAuth();
  const viewer = useQuery(api.users.viewer, convex.isAuthenticated ? {} : "skip");

  if (!isLoaded) return { state: "loading" };
  if (!isSignedIn) return { state: "signedOut" };
  if (convex.isLoading || viewer === undefined) return { state: "loading" };
  if (viewer.session === "signedIn") return { state: "signedIn", viewer };
  return { state: viewer.session };
}
