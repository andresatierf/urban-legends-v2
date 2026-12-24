import { jest } from "@jest/globals";
import {
  createTestClient,
  fakeUseAuth,
  type TestBackend,
  testConvex,
} from "@urban-legends/backend/testing";
import { modules } from "@urban-legends/backend/testing/modules.jest";
import { type FunctionReference, getFunctionName } from "convex/server";
// Needs @testing-library/react-native 13: renderRouter breaks on RNTL 14
// (expo/expo#47444). package.json pins it until SDK 58.
import { renderRouter } from "expo-router/testing-library";
import path from "path";
import { type ReactNode, useSyncExternalStore } from "react";
import { RootLayout } from "../src/session/RootLayout";
import type { SessionAuth } from "../src/session/session";
import { SessionProviders } from "../src/session/SessionProviders";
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
  /**
   * Parks every mutation the app sends until `releaseMutations()`. RNTL polls rather
   * than watching renders, so a screen that lasts only as long as its own mutation
   * (such as provisioning) is otherwise gone before the first look.
   */
  holdMutations?: boolean;
  /** The client has no connection. */
  offline?: boolean;
  /**
   * Keeps every live query this picks (by function name, such as "users:viewer",
   * and args) loading until `releaseQueries()`, so a test can see a screen
   * while one of its reads is still on its way.
   */
  holdQueries?: (name: string, args: Record<string, unknown>) => boolean;
};

type WatchQuery = (
  query: FunctionReference<"query">,
  args?: Record<string, unknown>,
) => { onUpdate: (callback: () => void) => () => void; localQueryResult: () => unknown };

/**
 * Renders the whole app at `url` over a fresh in-memory backend, signed in to
 * Clerk as `as`. A `url` function gets what `seed` resolved to, for a URL that
 * names a seeded row. Only the root layout's Providers differ from production: the real
 * `SessionProviders` over convex-test and a fake Clerk `useAuth`, so the real
 * src/app/_layout.tsx, with its ClerkProvider, never loads.
 */
export async function renderAt<Seeded = unknown>(
  url: string | ((seeded: Seeded | undefined) => string),
  {
    as = null,
    seed,
    holdMutations = false,
    offline = false,
    holdQueries,
  }: RenderAtOptions<Seeded> = {},
) {
  const { client, t } = createTestClient(testConvex(modules));
  const seeded = await seed?.(t);

  let releaseMutations = () => {};
  const held = holdMutations
    ? new Promise<void>((resolve) => (releaseMutations = resolve))
    : Promise.resolve();
  const send = client.mutation.bind(client) as SendMutation;
  const mutation = jest.fn<SendMutation>(async (...args) => {
    await held;
    return send(...args);
  });
  client.mutation = mutation as unknown as typeof client.mutation;

  if (offline) {
    client.connectionState = () =>
      ({ isWebSocketConnected: false }) as ReturnType<typeof client.connectionState>;
  }

  let queriesHeld = holdQueries !== undefined;
  const heldListeners = new Set<() => void>();
  const releaseQueries = () => {
    queriesHeld = false;
    for (const listener of heldListeners) listener();
  };
  if (holdQueries !== undefined) {
    const watch = client.watchQuery.bind(client) as unknown as WatchQuery;
    const held: WatchQuery = (query, args = {}) => {
      const inner = watch(query, args);
      if (!holdQueries(getFunctionName(query), args)) return inner;
      return {
        ...inner,
        onUpdate(callback) {
          heldListeners.add(callback);
          const unsubscribe = inner.onUpdate(callback);
          return () => {
            heldListeners.delete(callback);
            unsubscribe();
          };
        },
        localQueryResult: () => (queriesHeld ? undefined : inner.localQueryResult()),
      };
    };
    client.watchQuery = held as unknown as typeof client.watchQuery;
  }

  // Signing out signs every reader out, as Clerk does. One object per state: a fresh one per render
  // loops the provider's effects.
  const authListeners = new Set<() => void>();
  const signOut = jest.fn(async () => {
    auth = authAs(null);
    for (const listener of authListeners) listener();
  });
  const authAs = (subject: string | null): SessionAuth => ({
    ...fakeUseAuth(subject)(),
    userId: subject,
    signOut,
  });
  let auth = authAs(as);
  const subscribe = (listener: () => void) => {
    authListeners.add(listener);
    return () => authListeners.delete(listener);
  };
  const useAuth = () => useSyncExternalStore(subscribe, () => auth);

  const telemetry = recordingTelemetry();

  function TestProviders({ children }: { children: ReactNode }) {
    return (
      <SessionProviders client={client} useAuth={useAuth}>
        {children}
      </SessionProviders>
    );
  }

  const screen = renderRouter(
    {
      appDir: path.resolve(__dirname, "../src/app"),
      overrides: {
        _layout: () => <RootLayout Providers={TestProviders} telemetry={telemetry.telemetry} />,
      },
    },
    { initialUrl: typeof url === "string" ? url : url(seeded) },
  );

  return { screen, t, signOut, telemetry, mutation, releaseMutations, releaseQueries };
}
