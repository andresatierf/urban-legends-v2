import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { render } from "@testing-library/react";
import { createTestClient, fakeUseAuth, type TestBackend, testConvex } from "@urban-legends/backend/testing";
import { modules } from "@urban-legends/backend/testing/modules.vite";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { SessionProviders } from "~/convex";
import type { SessionAuth } from "~/lib/session";
import { routeTree } from "~/routeTree.gen";

type RenderAtOptions = {
  /** The Clerk subject signed in, or `null` for signed out. */
  as?: string | null;
  /** Writes to the fresh backend before the first render. */
  seed?: (t: TestBackend) => Promise<unknown>;
};

/**
 * Renders the whole app at `url` over a fresh in-memory backend, signed in to
 * Clerk as `as`. Only the root's Providers differ from production: the real
 * `SessionProviders` over convex-test and a fake Clerk `useAuth`.
 */
export async function renderAt(url: string, { as = null, seed }: RenderAtOptions = {}) {
  const { client, t } = createTestClient(testConvex(modules));
  await seed?.(t);

  const signOut = vi.fn(async (_options?: { redirectUrl?: string }) => {});
  // One object for every call: a fresh one per render loops the provider's effects.
  const auth: SessionAuth = { ...fakeUseAuth(as)(), signOut };
  const useAuth = () => auth;

  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
    context: {
      Providers: ({ children }: { children: ReactNode }) => (
        <SessionProviders client={client} useAuth={useAuth}>
          {children}
        </SessionProviders>
      ),
    },
  });
  render(<RouterProvider router={router} />);

  return { router, t, signOut };
}
