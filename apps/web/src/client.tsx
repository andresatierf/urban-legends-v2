import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";
import { initLocale } from "~/lib/locale";

// Start's default client entry, plus the locale on <html>. The shell is prerendered
// with the base locale, and React does not patch mismatched attributes on hydration,
// so the resolved locale has to be set before hydrateRoot.
document.documentElement.lang = initLocale();

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
  );
});
