import { describe, expect, test } from "bun:test";
import { sampleCall } from "../index";

// `roll` is the random draw in [0, 1) a success is kept or dropped on; 0.99 loses to every rate below 1.
const LOSING_ROLL = 0.99;

describe("sampleCall", () => {
  test.each(["error", "refused"] as const)("always keeps outcome %s, at rate 1", (outcome) => {
    const call = { outcome, functionType: "mutation", successRate: 0 } as const;
    expect(sampleCall(call, LOSING_ROLL)).toEqual({ keep: true, sample_rate: 1 });
  });

  test("always keeps a successful action over 2,000 ms, at rate 1", () => {
    const call = { outcome: "success", functionType: "action", successRate: 0.1 } as const;
    expect(sampleCall({ ...call, durationMs: 2001 }, LOSING_ROLL)).toEqual({
      keep: true,
      sample_rate: 1,
    });
  });

  test("samples an action of exactly 2,000 ms like any other success", () => {
    const call = { outcome: "success", functionType: "action", successRate: 0.1 } as const;
    expect(sampleCall({ ...call, durationMs: 2000 }, LOSING_ROLL)).toEqual({
      keep: false,
      sample_rate: 0.1,
    });
  });

  test("has no slow rule for mutations, whose clock does not advance", () => {
    const call = { outcome: "success", functionType: "mutation", successRate: 0.1 } as const;
    expect(sampleCall({ ...call, durationMs: 5000 }, LOSING_ROLL).keep).toBe(false);
  });

  test("keeps a success when the roll falls under the configured rate, and stamps that rate", () => {
    const call = { outcome: "success", functionType: "mutation", successRate: 0.25 } as const;
    expect(sampleCall(call, 0.24)).toEqual({ keep: true, sample_rate: 0.25 });
    expect(sampleCall(call, 0.25)).toEqual({ keep: false, sample_rate: 0.25 });
  });

  test("keeps every success at rate 1 and none at rate 0", () => {
    const call = { outcome: "success", functionType: "mutation" } as const;
    expect(sampleCall({ ...call, successRate: 1 }, 0.999999).keep).toBe(true);
    expect(sampleCall({ ...call, successRate: 0 }, 0).keep).toBe(false);
  });
});
