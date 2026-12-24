import registerAggregate from "@convex-dev/aggregate/test";
import registerPushNotifications from "@convex-dev/expo-push-notifications/test";
import type { ConvexReactClient } from "convex/react";
import { type FunctionReference, getFunctionName } from "convex/server";
import { convexTest, type TestConvex, type TestConvexForDataModel } from "convex-test";
import { convexToJson, type Value } from "convex/values";

import type { DataModel } from "../convex/_generated/dataModel";
import schema from "../convex/schema";

export type TestBackend = TestConvex<typeof schema>;

type Accessor = TestConvexForDataModel<DataModel>;

/**
 * A fresh in-memory backend over this package's schema, with the push and
 * aggregate components registered. `modules` is one of the two module maps:
 * `@urban-legends/backend/testing/modules.vite` under Vite, or `…/modules.jest`
 * where `import.meta.glob` does not exist (Jest maps each component's `/test`
 * entry to testing/pushNotifications.jest.ts and testing/aggregate.jest.ts for
 * the same reason).
 */
export function testConvex(modules: Record<string, () => Promise<unknown>>): TestBackend {
  const t = convexTest(schema, modules as Record<string, () => Promise<any>>);
  registerPushNotifications.register(t);
  registerAggregate.register(t);
  return t;
}

// One live query: every watch on the same function and args shares it, because
// `useQuery` reads results through throwaway watches it never subscribes to.
type LiveQuery = {
  query: FunctionReference<"query">;
  args: Record<string, Value>;
  listeners: Set<() => void>;
  result?: { value: unknown } | { error: unknown };
  // Only the latest run may store its result, so a slow early run never
  // overwrites a newer one.
  runs: number;
};

/**
 * A `ConvexReactClient` stand-in over a convex-test backend, for the real
 * `ConvexProvider`/`ConvexProviderWithClerk`. It has no reactivity model: every
 * write through it, or through the returned `t`, re-runs every live query.
 * It is always connected. Pagination and optimistic updates are not implemented.
 */
export function createTestClient(backend: TestBackend): {
  client: ConvexReactClient;
  t: TestBackend;
} {
  const live = new Map<string, LiveQuery>();
  let identity: string | null = null;
  // Settled whenever no `setAuth` is in flight; every query run waits on it, so
  // nothing runs anonymously while a token is being fetched.
  let authReady: Promise<void> = Promise.resolve();

  const current = (): Accessor =>
    identity === null ? backend : backend.withIdentity({ subject: identity });

  async function run(key: string, entry: LiveQuery) {
    const runId = ++entry.runs;
    await authReady;
    let result: LiveQuery["result"];
    try {
      result = { value: await current().query(entry.query, entry.args) };
    } catch (error) {
      result = { error };
    }
    if (live.get(key) !== entry || runId !== entry.runs) return;
    entry.result = result;
    for (const listener of entry.listeners) listener();
  }

  async function refresh() {
    for (const [key, entry] of live) await run(key, entry);
  }

  // Runs `call`, then re-runs every live query before handing back its result.
  function refreshing<Args extends unknown[], Result>(call: (...args: Args) => Promise<Result>) {
    return async (...args: Args) => {
      const result = await call(...args);
      await refresh();
      return result;
    };
  }

  function withRefresh<T extends Accessor>(accessor: T): T {
    return {
      ...accessor,
      mutation: refreshing(accessor.mutation) as T["mutation"],
      action: refreshing(accessor.action) as T["action"],
      run: refreshing(accessor.run) as T["run"],
      fetch: refreshing(accessor.fetch.bind(accessor)),
      finishInProgressScheduledFunctions: refreshing(accessor.finishInProgressScheduledFunctions),
      finishAllScheduledFunctions: refreshing(accessor.finishAllScheduledFunctions),
      withIdentity: (attributes) => withRefresh(accessor.withIdentity(attributes)),
      withRequestMetadata: (metadata) => withRefresh(accessor.withRequestMetadata(metadata)),
    };
  }

  const client = {
    watchQuery(query: FunctionReference<"query">, args: Record<string, Value> = {}) {
      const key = JSON.stringify([getFunctionName(query), convexToJson(args)]);

      return {
        onUpdate(callback: () => void) {
          let entry = live.get(key);
          if (entry === undefined) {
            entry = { query, args, listeners: new Set(), runs: 0 };
            live.set(key, entry);
            void run(key, entry);
          }
          const subscribed = entry;
          subscribed.listeners.add(callback);

          return () => {
            subscribed.listeners.delete(callback);
            if (subscribed.listeners.size === 0 && live.get(key) === subscribed) live.delete(key);
          };
        },
        // `undefined` while loading, as the real client reports it.
        localQueryResult() {
          const result = live.get(key)?.result;
          if (result === undefined) return undefined;
          if ("error" in result) throw result.error;
          return result.value;
        },
        journal: () => undefined,
      };
    },

    mutation: refreshing(
      (mutation: FunctionReference<"mutation">, args: Record<string, Value> = {}) =>
        current().mutation(mutation, args),
    ),

    action: refreshing((action: FunctionReference<"action">, args: Record<string, Value> = {}) =>
      current().action(action, args),
    ),

    connectionState: () => ({ isWebSocketConnected: true }),

    // Marks auth pending before its first await: `ConvexProviderWithAuth` calls
    // this from an effect that runs before its children subscribe, so their
    // first runs wait for the token instead of rendering signed out.
    setAuth(
      fetchToken: (args: { forceRefreshToken: boolean }) => Promise<string | null | undefined>,
      onChange?: (isAuthenticated: boolean) => void,
    ) {
      authReady = (async () => {
        identity = (await fetchToken({ forceRefreshToken: false })) ?? null;
      })();
      // Chained rather than awaited inside `authReady`: `refresh` waits on it.
      void authReady.then(async () => {
        await refresh();
        onChange?.(identity !== null);
      });
    },

    clearAuth() {
      identity = null;
      void refresh();
    },
  };

  return { client: client as unknown as ConvexReactClient, t: withRefresh(backend) };
}
