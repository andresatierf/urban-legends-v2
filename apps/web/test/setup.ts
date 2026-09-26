import { cleanup } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, vi } from "vitest";

// Vitest globals are off, so RTL cannot register its own cleanup.
afterEach(cleanup);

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

// Nor scrollTo, which the router's scroll restoration calls on every navigation.
window.scrollTo = () => {};

// Each test starts with no locale mirror, whatever the last one resolved.
afterEach(() => {
  document.cookie = "locale=; path=/; max-age=0";
});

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

// Nor the remembered Competition, which `/c/:competitionId` writes on every visit.
afterEach(() => localStorage.clear());
