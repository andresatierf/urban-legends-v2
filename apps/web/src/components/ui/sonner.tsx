import { m } from "@urban-legends/i18n";
import { CircleCheckIcon, InfoIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Toaster as Sonner } from "sonner";

// Toasts (docs/design/components.md#toast) report the outcome of an action the
// user just took: `toast.success` or the neutral `toast.info`, an icon plus
// text on --popover. No close button, no actions, no error toasts (a refusal
// is shown where it happened). They never take focus, so Sonner's Alt+T hotkey
// is off, and the region's name is localised.

const WIDE = "(min-width: 64rem)";

// From `lg` the rail replaces the bottom tabs; below it toasts sit centred
// above the tabs and never cover them (docs/design/accessibility-web.md#focus-not-obscured-2411).
function useWide() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
}

const aboveTabs = { bottom: "calc(var(--row-height) + 2rem)" };

export function Toaster() {
  const wide = useWide();
  return (
    <Sonner
      position={wide ? "bottom-right" : "bottom-center"}
      {...(!wide && { offset: aboveTabs })}
      mobileOffset={aboveTabs}
      hotkey={[]}
      customAriaLabel={m["shell.notifications"]()}
      icons={{
        success: <CircleCheckIcon aria-hidden="true" className="size-4 text-success" />,
        info: <InfoIcon aria-hidden="true" className="size-4 text-muted-foreground" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: { toast: "font-sans text-body shadow-elevation!" },
      }}
    />
  );
}
