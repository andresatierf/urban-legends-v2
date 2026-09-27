import type { Configuration as DomainConfiguration } from "@urban-legends/domain";
import { type Infer, v } from "convex/values";

// The Configuration shape, in one place: `competitions.config` holds the live
// copy and `competitionConfigVersions.config` holds every snapshot of it, and
// docs/storage-schema.md requires both to be the same validator, so neither can
// drift from the other or from the `PRESETS` authored against it.
//
// Shape only. Numeric and cross-field invariants — `min ≤ max` on
// `evidencePerParticipation` and `teamSize`, unique non-empty tier keys,
// `groupRule.min` in range, `caps[].max ≥ 1`, non-zero integer points — belong
// to `configurationIssues` in @urban-legends/domain; do not add them here.
export const configValidator = v.object({
  // IANA zone, e.g. "Europe/Lisbon". Day and week bucketing converts at the edge
  // using this, never a User's own `timezone`.
  timezone: v.string(),

  scoring: v.object({
    // Ordered; the tier a Participation is awarded under is referenced by `key`.
    tiers: v.array(
      v.object({
        key: v.string(),
        label: v.string(),
        points: v.object({ individual: v.number(), group: v.number() }),
      }),
    ),
    // What makes an Entry count as a group one, as a `kind` discriminated union
    // rather than optional flags.
    groupRule: v.union(
      // Fraction of team size, 0 < min ≤ 1.
      v.object({ kind: v.literal("ratio"), min: v.number() }),
      // Head count, integer min ≥ 1 and min ≤ teamSize.max.
      v.object({ kind: v.literal("count"), min: v.number() }),
    ),
  }),

  entry: v.object({
    // `min: 0` means Evidence is optional.
    evidencePerParticipation: v.object({ min: v.number(), max: v.number() }),
  }),

  review: v.object({
    entries: v.union(v.literal("manual"), v.literal("auto")),
    missionClaims: v.union(v.literal("manual"), v.literal("auto")),
  }),

  // Empty list, never an absent field, when a format caps nothing.
  caps: v.array(
    v.object({
      scope: v.union(v.literal("team"), v.literal("user")),
      // ISO week, Monday start, fixed.
      window: v.union(v.literal("day"), v.literal("week")),
      max: v.number(),
      // "group" counts only what satisfies `scoring.groupRule`.
      counts: v.union(v.literal("all"), v.literal("group")),
    }),
  ),

  teamSize: v.object({ min: v.number(), max: v.number() }),
});

export type Configuration = Infer<typeof configValidator>;

// The domain's hand-written `Configuration` must be this exact shape, both ways,
// or `configurationIssues` could pass a Configuration the validator rejects.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
true satisfies Same<Configuration, DomainConfiguration>;
