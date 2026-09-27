import { REFUSAL_CODES, type RefusalCode } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { toast } from "sonner";

// Matched on shape rather than `instanceof ConvexError`, which fails whenever the
// error comes from a different copy of `convex` than this module imports.
export function refusalCode(error: unknown): RefusalCode | undefined {
  if (typeof error !== "object" || error === null || !("data" in error)) return undefined;
  const { data } = error;
  if (typeof data !== "object" || data === null || !("code" in data)) return undefined;
  const { code } = data;
  return REFUSAL_CODES.find((known) => known === code);
}

/** The message for a backend refusal, or a generic one for any other failure. */
export function refusalMessage(error: unknown): string {
  const code = refusalCode(error);
  return code === undefined ? m["error.unknown"]() : m[`error.${code}`]();
}

/** Shows a refused write as a toast: the refusal convention for a control with no field of its own. */
export function toastRefusal(error: unknown): void {
  toast.error(refusalMessage(error));
}
