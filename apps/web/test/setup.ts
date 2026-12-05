import { cleanup, configure } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, vi } from "vitest";

// A file's first render loads its route modules cold, and the suite shares the
// machine with every other package's tests: one second is too tight for that.
configure({ asyncUtilTimeout: 3000 });

// Vitest globals are off, so RTL cannot register its own cleanup. Unmounting
// comes first: it flushes pending effects, which can write the locale cookie
// (LocaleSync) or the remembered Competition, and the clears below undo them.
// (Vitest runs afterEach hooks in reverse, so separate hooks would clear first.)
afterEach(() => {
  cleanup();
  // Each test starts with no locale mirror, whatever the last one resolved.
  document.cookie = "locale=; path=/; max-age=0";
  // Nor the remembered Competition, which `/c/:competitionId` writes on every visit.
  localStorage.clear();
});

// jsdom has no matchMedia, which the root's theme sync subscribes to. A light,
// never-changing OS preference is enough for screens.
window.matchMedia = (query: string): MediaQueryList => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
});

// Nor object URLs, which the Evidence picker previews files through.
URL.createObjectURL = () => "blob:preview";
URL.revokeObjectURL = () => {};

// Nor scrollTo, which the router's scroll restoration calls on every navigation.
window.scrollTo = () => {};

// Screens never render Clerk's own UI: its forms are Clerk's to test. The stubs
// expose the props a route chooses, so a test can read them.
vi.mock("@clerk/react", () => ({
  SignIn: ({ forceRedirectUrl, signUpUrl }: { forceRedirectUrl?: string; signUpUrl?: string }) =>
    createElement("div", {
      "data-testid": "clerk-sign-in",
      "data-force-redirect-url": forceRedirectUrl,
      "data-sign-up-url": signUpUrl,
    }),
  SignUp: ({ forceRedirectUrl, signInUrl }: { forceRedirectUrl?: string; signInUrl?: string }) =>
    createElement("div", {
      "data-testid": "clerk-sign-up",
      "data-force-redirect-url": forceRedirectUrl,
      "data-sign-in-url": signInUrl,
    }),
}));
