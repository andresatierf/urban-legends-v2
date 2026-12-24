import type { CallOutcome, FunctionType } from "./events";

// An action slower than this is always kept.
const SLOW_ACTION_MS = 2000;

type SampledCall = {
  outcome: CallOutcome;
  functionType: FunctionType;
  // Actions only: time does not advance inside a mutation, so it has no duration to judge.
  durationMs?: number | undefined;
  // The configured share of successful calls to keep, from 0 to 1.
  successRate: number;
};

/**
 * Whether a call's `function_called` event is sent, and the `sample_rate` to stamp on it so counts can
 * be scaled back up by `1 / sample_rate`. Errors, refusals and slow actions are always kept; other
 * successes are kept when `roll`, the caller's random draw in [0, 1), falls under the configured rate.
 */
export function sampleCall(
  { outcome, functionType, durationMs = 0, successRate }: SampledCall,
  roll: number,
): { keep: boolean; sample_rate: number } {
  const slow = functionType === "action" && durationMs > SLOW_ACTION_MS;
  if (outcome !== "success" || slow) return { keep: true, sample_rate: 1 };
  return { keep: roll < successRate, sample_rate: successRate };
}
