import type { ConvexProviderWithClerk } from "convex/react-clerk";
import type { ComponentProps } from "react";

type UseAuth = ComponentProps<typeof ConvexProviderWithClerk>["useAuth"];

/**
 * A stand-in for Clerk's `useAuth`, signed in as `subject` (or signed out when
 * `null`). Pass it to the real `ConvexProviderWithClerk`: the provider calls
 * `getToken`, and `createTestClient`'s `setAuth` turns the returned token — the
 * subject itself — into `t.withIdentity({ subject })`. That token is the only
 * way the identity reaches the backend.
 *
 * The object and its `getToken` are built once and returned on every call: a
 * fresh one per render would re-run `ConvexProviderWithAuth`'s effects, which
 * call `setAuth` and `clearAuth`, in a loop.
 */
export function fakeUseAuth(subject: string | null): UseAuth {
  const auth: ReturnType<UseAuth> = {
    isLoaded: true,
    isSignedIn: subject !== null,
    getToken: async () => subject,
    orgId: null,
    orgRole: null,
    sessionId: subject && `sess_${subject}`,
    sessionClaims: null,
  };

  return () => auth;
}
