import { afterEach, beforeEach } from "vitest";

// jsdom's matchMedia (test/setup.ts) matches nothing, so screens render their
// phone layout. A describe that calls `wideViewport()` renders from `lg` up.
export function wideViewport() {
  let phone: typeof window.matchMedia;
  beforeEach(() => {
    phone = window.matchMedia;
    // test/setup.ts's stub returns a fresh plain object per call, so it is safe to overwrite.
    window.matchMedia = (query: string) =>
      Object.assign(phone(query), { matches: query.includes("min-width: 64rem") });
  });
  afterEach(() => {
    window.matchMedia = phone;
  });
}
