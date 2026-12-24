import { createRouter, type RouterHistory } from "@tanstack/react-router";
import { ClerkConvexProviders } from "./convex";
import { webBuildInfo } from "./lib/buildInfo";
import { competitionIdOf } from "./lib/pageView";
import { createWebTelemetry } from "./lib/telemetry";
import type { RouterContext } from "./routes/__root";
import { routeTree } from "./routeTree.gen";

/** The app's router. Screen tests pass their own providers, telemetry and history. */
export function createAppRouter({
  history,
  ...context
}: RouterContext & { history?: RouterHistory }) {
  return createRouter({
    routeTree,
    context,
    ...(history && { history }),
    scrollRestoration: true,
    defaultPreload: "intent",
    // Every route's error boundary, whichever `errorComponent` it shows.
    defaultOnCatch: (error) => void context.telemetry.captureException(error),
  });
}

export function getRouter() {
  const telemetry = createWebTelemetry({
    ...webBuildInfo,
    sentryDsn: import.meta.env.VITE_SENTRY_DSN as string | undefined,
    posthogKey: import.meta.env.VITE_POSTHOG_KEY as string | undefined,
    competitionId: () => competitionIdOf(router),
  });
  const router = createAppRouter({ Providers: ClerkConvexProviders, telemetry });
  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
