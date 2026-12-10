import { m } from "@urban-legends/i18n";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "~/lib/utils";

// docs/design/components.md#spinner--loading-both

/** The quiet indicator itself. Decorative: whatever holds it carries the name or the status. */
function Spinner({ className }: { className?: string }) {
  return (
    <LoaderCircle
      aria-hidden="true"
      className={cn("size-4 shrink-0 motion-safe:animate-spin", className)}
    />
  );
}

/** How long a load stays invisible, so quick ones never flash an indicator. */
const LOADING_DELAY_MS = 300;

/**
 * Shows nothing for the first ~300ms, then one quiet indicator where the content will be.
 * It sits below the page's `h1` and never replaces it.
 */
function Loading({ className }: { className?: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShown(true), LOADING_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);
  if (!shown) return null;
  return (
    <output className={cn("flex items-center gap-2 py-6 text-muted-foreground", className)}>
      <Spinner />
      <span>{m["common.loading"]()}</span>
    </output>
  );
}

export { Loading, Spinner };
