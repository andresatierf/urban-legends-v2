import type { BareRefusalCode, Refusal } from "@urban-legends/domain";
import { ConvexError } from "convex/values";

// Every expected failure leaves the backend through here, so clients can switch
// on `error.data.code`. A code that carries a payload must be thrown with it.
export function refuse(code: BareRefusalCode): never;
export function refuse(refusal: Refusal): never;
export function refuse(arg: BareRefusalCode | Refusal): never {
  throw new ConvexError<Refusal>(typeof arg === "string" ? { code: arg } : arg);
}
