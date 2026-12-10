// Who is signed in, as both apps' `useSession` reports it: Clerk first, then
// Convex. Generic over `users.viewer`'s return type, which this package cannot
// import (the backend depends on it).

type SignedIn<Viewer> = Extract<Viewer, { session: "signedIn" }>;

export type SessionState<Viewer> =
  | { state: "loading" | "signedOut" | "provisioning" | "deleted" }
  | { state: "signedIn"; viewer: SignedIn<Viewer> };

/**
 * The session from Clerk's `isLoaded`/`isSignedIn`, Convex's auth loading flag
 * and the `users.viewer` answer. `viewer` is undefined until Convex holds the
 * token and answers, so a signed-in page never flashes the anonymous
 * `signedOut` answer on the way.
 */
export function sessionState<
  Viewer extends { session: "signedOut" | "provisioning" | "deleted" | "signedIn" },
>({
  authLoaded,
  signedIn,
  convexLoading,
  viewer,
}: {
  authLoaded: boolean;
  signedIn: boolean | undefined;
  convexLoading: boolean;
  viewer: Viewer | undefined;
}): SessionState<Viewer> {
  if (!authLoaded) return { state: "loading" };
  if (!signedIn) return { state: "signedOut" };
  if (convexLoading || viewer === undefined) return { state: "loading" };
  if (isSignedIn(viewer)) return { state: "signedIn", viewer };
  return { state: viewer.session as Exclude<Viewer["session"], "signedIn"> };
}

function isSignedIn<Viewer extends { session: string }>(
  viewer: Viewer,
): viewer is SignedIn<Viewer> {
  return viewer.session === "signedIn";
}
