import { createRootRoute, HeadContent, Outlet, Scripts, ScriptOnce } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ConvexClientProvider } from "~/convex";
import { useThemeSync } from "~/lib/theme";
import { THEME_INIT_SCRIPT } from "~/lib/themeInitScript";
import appCss from "~/styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Urban Legends" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootDocument,
  component: () => (
    <ConvexClientProvider>
      <Outlet />
    </ConvexClientProvider>
  ),
});

function RootDocument({ children }: { children: ReactNode }) {
  useThemeSync();
  return (
    // The inline script sets `dark` on <html> before React hydrates, so the class
    // differs from the prerendered shell by design.
    <html lang="en" suppressHydrationWarning>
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
