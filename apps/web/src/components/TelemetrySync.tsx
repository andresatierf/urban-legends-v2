import { useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { pageView } from "~/lib/pageView";
import { useSessionAuth } from "~/lib/session";

/**
 * Tells telemetry who is signed in and which page they see. Rendered before the page, so its effects
 * run first and whatever the page sends is already theirs.
 */
export function TelemetrySync() {
  const router = useRouter();
  const { telemetry } = router.options.context;
  const { isLoaded, isSignedIn, userId } = useSessionAuth();
  const signedInAs = isSignedIn && userId ? userId : undefined;
  // Undefined until the first load settles. Search parameters are not a new page.
  const pathname = useRouterState({ select: (state) => state.resolvedLocation?.pathname });

  useEffect(() => {
    if (!isLoaded) return;
    if (signedInAs === undefined) telemetry.reset();
    else telemetry.identify(signedInAs);
  }, [telemetry, isLoaded, signedInAs]);

  // Analytics start at sign-in: a page seen signed out is never sent.
  useEffect(() => {
    if (pathname === undefined || signedInAs === undefined) return;
    telemetry.capture("$pageview", pageView(router));
  }, [telemetry, router, pathname, signedInAs]);

  return null;
}
