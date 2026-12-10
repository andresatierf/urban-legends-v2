import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { render } from "@testing-library/react";
import {
  createTestClient,
  fakeUseAuth,
  type TestBackend,
  testConvex,
} from "@urban-legends/backend/testing";
import { modules } from "@urban-legends/backend/testing/modules.vite";
import type { FunctionReference } from "convex/server";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { SessionProviders } from "~/convex";
import type { SessionAuth } from "~/lib/session";
import { routeTree } from "~/routeTree.gen";

type SendMutation = (
  reference: FunctionReference<"mutation">,
  args?: Record<string, unknown>,
  options?: unknown,
) => Promise<unknown>;

type RenderAtOptions<Seeded> = {
  /** The Clerk subject signed in, or `null` for signed out. */
  as?: string | null;
  /** Writes to the fresh backend before the first render. */
  seed?: (t: TestBackend) => Promise<Seeded>;
};

/**
 * Renders the whole app at `url` over a fresh in-memory backend, signed in to
 * Clerk as `as`. Only the root's Providers differ from production: the real
 * `SessionProviders` over convex-test and a fake Clerk `useAuth`. `url` may be
 * built from what `seed` returned, for paths that carry a seeded id.
 */
export async function renderAt<Seeded = unknown>(
  url: string | ((seeded: Seeded) => string),
  { as = null, seed }: RenderAtOptions<Seeded> = {},
) {
  const { client, t } = createTestClient(testConvex(modules));
  const seeded = (await seed?.(t)) as Seeded;

  // Forwards every call to the real backend; lets a test make one real call refuse.
  const send = client.mutation.bind(client) as SendMutation;
  const mutation = vi.fn<SendMutation>((...args) => send(...args));
  client.mutation = mutation as unknown as typeof client.mutation;

  const signOut = vi.fn(async (_options?: { redirectUrl?: string }) => {});
  // One object for every call: a fresh one per render loops the provider's effects.
  const auth: SessionAuth = { ...fakeUseAuth(as)(), signOut };
  const useAuth = () => auth;

  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [typeof url === "string" ? url : url(seeded)] }),
    context: {
      Providers: ({ children }: { children: ReactNode }) => (
        <SessionProviders client={client} useAuth={useAuth}>
          {children}
        </SessionProviders>
      ),
    },
  });
  // Into the document itself, as client.tsx hydrates it: the root renders
  // <html>, and one nested inside a <div> hangs Base UI's popups as they close.
  render(<RouterProvider router={router} />, { container: document as unknown as HTMLElement });

  return { router, t, signOut, mutation, seeded };
}
