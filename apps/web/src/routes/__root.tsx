import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  ScriptOnce,
} from "@tanstack/react-router";
import type { ComponentType, ReactNode } from "react";
import { getLocale, m } from "@urban-legends/i18n";
import { RouteError } from "~/components/states";
import { StatusLine } from "~/components/StatusLine";
import { Toaster } from "~/components/ui/sonner";
import { useRouteFocus } from "~/lib/routeFocus";
import { useThemeSync } from "~/lib/theme";
import { THEME_INIT_SCRIPT } from "~/lib/themeInitScript";
import appCss from "~/styles.css?url";

// The providers every route renders under. Production passes Clerk and Convex
// (router.tsx); screen tests pass the same session providers over convex-test.
type RouterContext = { Providers: ComponentType<{ children: ReactNode }> };

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: m["common.appName"]() },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootDocument,
  component: RootComponent,
  errorComponent: RouteError,
});

function RootComponent() {
  const { Providers } = Route.useRouteContext();
  useRouteFocus();
  return (
    <Providers>
      <StatusLine>
        <Outlet />
      </StatusLine>
      <Toaster />
    </Providers>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  useThemeSync();
  return (
    // The inline script sets `dark` and client.tsx sets `lang` on <html> before React
    // hydrates, so both differ from the prerendered shell by design.
    <html lang={getLocale()} suppressHydrationWarning>
      <head>
        {/* Blocking and first, so the theme class is on <html> before any paint. */}
        <ScriptOnce>{THEME_INIT_SCRIPT}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
