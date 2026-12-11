import { useRouter } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import { useEffect } from "react";

/**
 * docs/design/accessibility-web.md#route-changes-and-titles: a navigation that changes the
 * pathname moves focus to the new page's `main h1`, which TanStack Router does not do. The first
 * load and search-parameter changes move nothing. Before the new page mounts, the title falls
 * back to the app's name until its PageHeader names it, so a page never wears the last one's.
 */
export function useRouteFocus() {
  const router = useRouter();

  useEffect(() => {
    let stop = () => {};
    const unmounting = router.subscribe("onBeforeRouteMount", (event) => {
      if (event.fromLocation !== undefined && event.pathChanged) {
        document.title = m["common.appName"]();
      }
    });
    const unrendered = router.subscribe("onRendered", (event) => {
      if (event.fromLocation === undefined || !event.pathChanged) return;
      stop();
      stop = focusHeadingOnceShown();
    });
    return () => {
      unmounting();
      unrendered();
      stop();
    };
  }, [router]);
}

// Focuses `main h1` now, or as soon as it renders (a page whose layout is still loading). Gives
// up when the user moves focus somewhere themselves first, so a late heading never steals it.
function focusHeadingOnceShown(): () => void {
  if (focusHeading()) return () => {};
  const observer = new MutationObserver(() => {
    if (focusHeading()) stop();
  });
  const stop = () => {
    observer.disconnect();
    document.removeEventListener("focusin", stop);
  };
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("focusin", stop);
  return stop;
}

function focusHeading(): boolean {
  const heading = document.querySelector<HTMLElement>("main h1");
  if (heading === null) return false;
  if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
  heading.focus();
  return true;
}
