import { getLocale, type Locale, m } from "@urban-legends/i18n";
import { type CapBreach, capReachedText } from "./entries";
import { type DeletedUser, REFUSAL_CODES, type RefusalCode } from "./index";

// A backend Refusal as the apps word it. Rendered in `locale`, by default the
// one the app has set.

// Matched on shape rather than `instanceof ConvexError`, which fails whenever the
// error comes from a different copy of `convex` than the caller imports.
export function refusalCode(error: unknown): RefusalCode | undefined {
  if (typeof error !== "object" || error === null || !("data" in error)) return undefined;
  const { data } = error;
  if (typeof data !== "object" || data === null || !("code" in data)) return undefined;
  const { code } = data;
  return REFUSAL_CODES.find((known) => known === code);
}

/** The message for a backend refusal, or a generic one for any other failure. */
export function refusalMessage(error: unknown, locale: Locale = getLocale()): string {
  const code = refusalCode(error);
  return code === undefined ? m["error.unknown"]({}, { locale }) : m[`error.${code}`]({}, { locale });
}

function refusalData(error: unknown): Record<string, unknown> {
  return (error as { data: Record<string, unknown> }).data;
}

/**
 * An Entry write's refusal as a sentence. `capReached` names the Cap, the day or
 * week and, for a per-person Cap, the member `memberName` resolves from its
 * `userId`; it falls back to the bare message when that name is unknown.
 * `invalidEvidenceCount` gives the range it asks for. `invalidTransition` means
 * the Entry was reviewed, deleted or otherwise moved on since it was loaded (the
 * generic message speaks of Competition phases). Anything else is
 * `refusalMessage`'s.
 */
export function entryRefusalText(
  error: unknown,
  {
    timeZone,
    memberName,
    locale = getLocale(),
  }: {
    timeZone: string;
    memberName: (userId: string) => string | DeletedUser | undefined;
    locale?: Locale;
  },
): string {
  const code = refusalCode(error);
  if (code === "invalidTransition") return m["entry.changedMeanwhile"]({}, { locale });
  if (code === "capReached") {
    const breach = refusalData(error) as unknown as CapBreach;
    const member = breach.userId === undefined ? undefined : memberName(breach.userId);
    if (breach.cap.scope === "user" && member === undefined) return m["error.capReached"]({}, { locale });
    return capReachedText(breach, { ...(member !== undefined && { member }), timeZone, locale });
  }
  if (code === "invalidEvidenceCount") {
    const { min, max } = refusalData(error) as { min: number; max: number };
    return m["error.invalidEvidenceCount.range"]({ min, max }, { locale });
  }
  return refusalMessage(error, locale);
}
