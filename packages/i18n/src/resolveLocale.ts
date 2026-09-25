import { baseLocale, isLocale, type Locale } from "./paraglide/runtime.js";

export type LocaleCandidates = {
  /** `User.locale`, once Convex has answered. */
  user?: string | null | undefined;
  /** The local mirror: the `locale` cookie on web, device storage on mobile. */
  mirror?: string | null | undefined;
  /** The browser or device preference, most preferred first. */
  preferred?: readonly string[] | null | undefined;
};

// A primary language subtag followed by any number of subtags: `pt`, `pt-BR`, `en_GB`.
const LANGUAGE_TAG = /^([a-z]{2,3})(?:[-_][a-z0-9]{1,8})*$/i;

function normalise(candidate: string | null | undefined): Locale | undefined {
  if (typeof candidate !== "string") return undefined;
  const bare = candidate.trim().toLowerCase();
  if (isLocale(bare)) return bare;
  const primary = LANGUAGE_TAG.exec(bare)?.[1];
  return primary !== undefined && isLocale(primary) ? primary : undefined;
}

/**
 * ADR-0009's resolution order: `User.locale` → the local mirror → the browser or
 * device preference → `en`. Unsupported or malformed candidates are skipped.
 */
export function resolveLocale({ user, mirror, preferred }: LocaleCandidates): Locale {
  for (const candidate of [user, mirror, ...(preferred ?? [])]) {
    const locale = normalise(candidate);
    if (locale !== undefined) return locale;
  }
  return baseLocale;
}
