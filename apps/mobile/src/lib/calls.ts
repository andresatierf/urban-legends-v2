import { type ObservedCall, observedCall } from "@urban-legends/domain";
import {
  type ConvexReactClient,
  useAction as useConvexAction,
  useConvex,
  useMutation as useConvexMutation,
} from "convex/react";
import {
  type FunctionArgs,
  type FunctionReference,
  type FunctionReturnType,
  getFunctionName,
} from "convex/server";
import { useCallback, useMemo } from "react";
import { Platform } from "react-native";
import { mobileBuildInfo } from "../buildInfo";
import { useTelemetry } from "../telemetry/TelemetryProvider";

// Convex's `useMutation` and `useAction`, except that each call carries the PostHog session and a failed
// one is reported before it is rethrown (`observedCall` in packages/domain). They have no optimistic
// updates.

type Callable = FunctionReference<"mutation"> | FunctionReference<"action">;
type Call<F extends Callable> = ObservedCall<FunctionArgs<F>, FunctionReturnType<F>>;

export function useMutation<F extends FunctionReference<"mutation">>(mutation: F): Call<F> {
  return useObservedCall<F>(mutation, useConvexMutation(mutation));
}

export function useAction<F extends FunctionReference<"action">>(action: F): Call<F> {
  return useObservedCall<F>(action, useConvexAction(action));
}

// Stable across renders, as Convex's own are: `api.x.y` is a new object on every read, its name is not.
function useObservedCall<F extends Callable>(
  reference: F,
  send: (args: FunctionArgs<F>) => Promise<FunctionReturnType<F>>,
): Call<F> {
  const telemetry = useTelemetry();
  const path = getFunctionName(reference);
  return useMemo(
    () =>
      observedCall(path, send, {
        telemetry,
        platform: Platform.OS === "android" ? "android" : "ios",
        release: mobileBuildInfo.release,
      }),
    [path, send, telemetry],
  );
}

/**
 * `useMutation` for a call that must not hold the User up. Convex queues a mutation while offline and
 * its promise stays pending; this one fails at once with no connection, unsent, and after
 * `timeoutMs` on one that does not answer. Either is reported like any failure.
 */
export function useBoundedMutation<F extends FunctionReference<"mutation">>(
  mutation: F,
  timeoutMs: number,
): Call<F> {
  const client = useConvex();
  const mutate = useConvexMutation(mutation);
  const send = useCallback(
    (args: FunctionArgs<F>) => settleWithin(timeoutMs, client, () => mutate(args)),
    [client, mutate, timeoutMs],
  );
  return useObservedCall<F>(mutation, send);
}

async function settleWithin<T>(
  timeoutMs: number,
  client: ConvexReactClient,
  send: () => Promise<T>,
): Promise<T> {
  if (!client.connectionState().isWebSocketConnected) throw new Error("Not sent: no connection");
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`No answer in ${timeoutMs} ms`)), timeoutMs);
  });
  try {
    return await Promise.race([send(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
