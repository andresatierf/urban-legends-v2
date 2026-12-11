import { useSyncExternalStore } from "react";

const WIDE = "(min-width: 64rem)";

/** Whether the viewport is `lg` (64rem) or wider, where the rail replaces the bottom tabs. */
export function useWide() {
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
