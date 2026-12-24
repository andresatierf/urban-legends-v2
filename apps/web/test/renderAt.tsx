import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { act, render } from "@testing-library/react";
import {
  createTestClient,
  fakeUseAuth,
  type TestBackend,
  testConvex,
} from "@urban-legends/backend/testing";
import { modules } from "@urban-legends/backend/testing/modules.vite";
import type { FunctionReference } from "convex/server";
import { type ReactNode, useSyncExternalStore } from "react";
import { vi } from "vitest";
import { SessionProviders } from "~/convex";
import type { SessionAuth } from "~/lib/session";
import { createAppRouter } from "~/router";
import { recordingTelemetry } from "./recordingTelemetry";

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
 * built from what `seed` returned, for paths that carry a seeded id. `telemetry`
 * records what the app would have sent to Sentry and PostHog.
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

  // Signing out signs every reader out, as Clerk does.
  const signOut = vi.fn(async (_options?: { redirectUrl?: string }) => {
    act(() => session.set(null));
  });
  const session = fakeSession(as, signOut);

  const telemetry = recordingTelemetry();
  const router = createAppRouter({
    history: createMemoryHistory({ initialEntries: [typeof url === "string" ? url : url(seeded)] }),
    telemetry: telemetry.port,
    Providers: ({ children }: { children: ReactNode }) => (
      <SessionProviders client={client} useAuth={session.useAuth}>
        {children}
      </SessionProviders>
    ),
  });
  // Into the document itself, as client.tsx hydrates it: the root renders
  // <html>, and one nested inside a <div> hangs Base UI's popups as they close.
  render(<RouterProvider router={router} />, { container: document as unknown as HTMLElement });

  return { router, t, signOut, mutation, telemetry, seeded };
}

/** Clerk's `useAuth`, whose subject a test can change while the app is on screen. */
function fakeSession(initial: string | null, signOut: SessionAuth["signOut"]) {
  // One object per subject: a fresh one per render loops the provider's effects.
  const authOf = (userId: string | null): SessionAuth => ({
    ...fakeUseAuth(userId)(),
    userId,
    signOut,
  });
  let auth = authOf(initial);
  const readers = new Set<() => void>();

  return {
    set(userId: string | null) {
      auth = authOf(userId);
      for (const read of readers) read();
    },
    useAuth: () =>
      useSyncExternalStore(
        (read) => {
          readers.add(read);
          return () => readers.delete(read);
        },
        () => auth,
      ),
  };
}
