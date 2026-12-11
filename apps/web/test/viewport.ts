import { afterEach, beforeEach } from "vitest";

// jsdom's matchMedia (test/setup.ts) matches nothing, so screens render their
// phone layout. A describe that calls `wideViewport()` renders from `lg` up.
export function wideViewport() {
  let phone: typeof window.matchMedia;
  beforeEach(() => {
    phone = window.matchMedia;
    window.matchMedia = (query: string) => ({
      ...phone(query),
      matches: query.includes("min-width: 64rem"),
    });
  });
  afterEach(() => {
    window.matchMedia = phone;
  });
}
