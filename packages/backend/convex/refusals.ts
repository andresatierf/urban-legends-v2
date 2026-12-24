import type { BareRefusalCode, BusinessFields, CapBreach, Refusal } from "@urban-legends/domain";
import { ConvexError } from "convex/values";

// Every expected failure leaves the backend through here, so clients can switch
// on `error.data.code`. A code that carries a payload must be thrown with it.
export function refuse(code: BareRefusalCode): never;
export function refuse(refusal: Refusal): never;
export function refuse(arg: BareRefusalCode | Refusal): never {
  throw new ConvexError<Refusal>(typeof arg === "string" ? { code: arg } : arg);
}

// ── What a refusal says on its call's wide event ──────────────────────────────

/** Which Cap a rule check came down to. Its member is another User, so they stay out of the event. */
export function capFields({ cap, windowStart }: CapBreach): BusinessFields {
  return {
    cap_key: `${cap.scope}_${cap.window}_${cap.counts}`,
    cap_max: cap.max,
    window_start: windowStart,
  };
}

// The payload a Refusal carries, flattened. Written out code by code, so nothing about a person slips in.
export function refusalDetail(refusal: Refusal): BusinessFields {
  switch (refusal.code) {
    case "capReached":
      return capFields(refusal);
    case "invalidEvidenceCount":
      return { evidence_min: refusal.min, evidence_max: refusal.max };
    case "configurationConflict":
      return { current_version: refusal.currentVersion };
    case "invalidConfiguration":
      return { configuration_issues: refusal.issues.map(({ path, code }) => `${path}:${code}`) };
    default:
      return {};
  }
}
