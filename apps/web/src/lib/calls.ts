import { useRouter } from "@tanstack/react-router";
import { type ObservedCall, observedCall } from "@urban-legends/domain";
import { useAction as useConvexAction, useMutation as useConvexMutation } from "convex/react";
import {
  type FunctionArgs,
  type FunctionReference,
  type FunctionReturnType,
  getFunctionName,
} from "convex/server";
import { useMemo } from "react";
import { webBuildInfo } from "./buildInfo";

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
  const { telemetry } = useRouter().options.context;
  const path = getFunctionName(reference);
  return useMemo(
    () => observedCall(path, send, { telemetry, platform: "web", release: webBuildInfo.release }),
    [path, send, telemetry],
  );
}
