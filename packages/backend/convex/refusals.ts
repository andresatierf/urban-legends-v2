import type { Refusal, RefusalCode } from "@urban-legends/domain";
import { ConvexError } from "convex/values";

// Every expected failure leaves the backend through here, so clients can switch
// on `error.data.code`.
export function refuse(code: RefusalCode): never {
  throw new ConvexError<Refusal>({ code });
}
