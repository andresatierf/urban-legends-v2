import { isTimezone } from "./timezones";

// A Competition's rules (CONTEXT.md: Configuration). Written out by hand to
// match the backend's `configValidator` field for field; a two-way type check in
// competitionConfig.ts fails typecheck if the two drift. A `type` alias with
// mutable arrays, so it satisfies Convex's `Value` constraint and equals
// `Infer<typeof configValidator>`.
export type Configuration = {
  timezone: string;
  scoring: {
    tiers: { key: string; label: string; points: { individual: number; group: number } }[];
    groupRule: { kind: "ratio"; min: number } | { kind: "count"; min: number };
  };
  entry: {
    evidencePerParticipation: { min: number; max: number };
  };
  review: {
    entries: "manual" | "auto";
    missionClaims: "manual" | "auto";
  };
  caps: {
    scope: "team" | "user";
    window: "day" | "week";
    max: number;
    counts: "all" | "group";
  }[];
  teamSize: { min: number; max: number };
};

// The two real formats, as a TypeScript constant typed against the same
// shape the rows use ([ADR-0002](../../../docs/adr/0002-competition-rules-as-configuration.md)):
// a preset is a starting point developers ship, not editable shared state, so
// there is no `presets` table. Creating a Competition copies `config` onto the
// row, which then owns it — editing a preset here never touches a live
// Competition.
//
// Values are taken from docs/storage-schema.md's grounding table.

export const PRESET_KEYS = ["2025", "2026"] as const;

export type PresetKey = (typeof PRESET_KEYS)[number];

// Identical in both presets, per the grounding table's "same points" note for
// the 2026 column.
const TIERS: Configuration["scoring"]["tiers"] = [
  { key: "regular", label: "Regular", points: { individual: 2, group: 20 } },
  {
    key: "urbanSports",
    label: "Urban Sports",
    points: { individual: 3, group: 30 },
  },
];

export const PRESETS: Record<
  PresetKey,
  { label: string; description: string; config: Configuration }
> = {
  "2025": {
    label: "Urban Legends 2025",
    description:
      "Last year's format: a ratio group rule and one entry per person per day.",
    config: {
      timezone: "Europe/Lisbon",
      scoring: {
        tiers: TIERS,
        groupRule: { kind: "ratio", min: 0.5 },
      },
      entry: {
        evidencePerParticipation: { min: 1, max: 5 },
      },
      review: {
        entries: "manual",
        missionClaims: "manual",
      },
      caps: [{ scope: "user", window: "day", max: 1, counts: "all" }],
      teamSize: { min: 3, max: 5 },
    },
  },

  "2026": {
    label: "Urban Legends 2026",
    description:
      "This year's format: a head-count group rule, one entry per person per day and a weekly cap on group entries.",
    config: {
      timezone: "Europe/Lisbon",
      scoring: {
        tiers: TIERS,
        groupRule: { kind: "count", min: 2 },
      },
      entry: {
        evidencePerParticipation: { min: 1, max: 5 },
      },
      review: {
        entries: "manual",
        missionClaims: "manual",
      },
      // The 2025 daily cap stays; the weekly group cap is added on top of it.
      caps: [
        { scope: "user", window: "day", max: 1, counts: "all" },
        { scope: "team", window: "week", max: 2, counts: "group" },
      ],
      teamSize: { min: 3, max: 5 },
    },
  },
};

// The timezone a Blank Competition falls back to when its creator has none.
export const DEFAULT_TIMEZONE = "Europe/Lisbon";

// The Configuration a Competition started Blank begins with: one Tier, a
// two-person group rule, manual review and no Caps. A fresh object every call,
// so no Competition shares arrays with another.
export function BLANK_CONFIGURATION(timezone: string): Configuration {
  return {
    timezone,
    scoring: {
      tiers: [{ key: "regular", label: "Regular", points: { individual: 1, group: 10 } }],
      groupRule: { kind: "count", min: 2 },
    },
    entry: {
      evidencePerParticipation: { min: 1, max: 5 },
    },
    review: {
      entries: "manual",
      missionClaims: "manual",
    },
    caps: [],
    teamSize: { min: 1, max: 5 },
  };
}

const CONFIGURATION_ISSUE_CODES = [
  "empty",
  "duplicate",
  "notInteger",
  "outOfRange",
  "minAboveMax",
  "exceedsTeamSize",
  "unknownTimezone",
] as const;

type ConfigurationIssueCode = (typeof CONFIGURATION_ISSUE_CODES)[number];

// One thing wrong with a Configuration. `path` is dotted, with array indices as
// segments, e.g. `scoring.tiers.1.key`. A `type` alias so it can travel in a
// `ConvexError`.
export type ConfigurationIssue = { path: string; code: ConfigurationIssueCode };

// An integer check with a lower bound: `notInteger` first, then `outOfRange`.
function integerIssue(value: number, min: number): ConfigurationIssueCode | undefined {
  if (!Number.isInteger(value)) return "notInteger";
  if (value < min) return "outOfRange";
  return undefined;
}

type Report = (path: string, code: ConfigurationIssueCode | undefined) => void;

// The Tier list's issues, in field order: none at all, then per Tier an empty or
// repeated key, an empty label, and non-integer or zero points on either side.
function tierIssues(tiers: Configuration["scoring"]["tiers"], report: Report) {
  if (tiers.length === 0) report("scoring.tiers", "empty");
  const seenKeys = new Set<string>();
  tiers.forEach((tier, i) => {
    const path = `scoring.tiers.${i}`;
    if (tier.key.trim() === "") report(`${path}.key`, "empty");
    else if (seenKeys.has(tier.key)) report(`${path}.key`, "duplicate");
    seenKeys.add(tier.key);

    if (tier.label.trim() === "") report(`${path}.label`, "empty");

    for (const side of ["individual", "group"] as const) {
      const points = tier.points[side];
      report(
        `${path}.points.${side}`,
        !Number.isInteger(points) ? "notInteger" : points === 0 ? "outOfRange" : undefined,
      );
    }
  });
}

// A min/max pair's issues: each bound an integer from its own lower bound, and
// `min` above a valid `max` is `minAboveMax` on `min`.
function rangeIssues(
  range: { min: number; max: number },
  minFloor: number,
  maxFloor: number,
): { min: ConfigurationIssueCode | undefined; max: ConfigurationIssueCode | undefined } {
  const max = integerIssue(range.max, maxFloor);
  const min =
    integerIssue(range.min, minFloor) ??
    (max === undefined && range.min > range.max ? "minAboveMax" : undefined);
  return { min, max };
}

// A ratio rule's `min` lies in (0, 1]; a count rule's is an integer from 1 that
// a valid Team size maximum must not be below.
function groupRuleIssue(
  groupRule: Configuration["scoring"]["groupRule"],
  teamSize: Configuration["teamSize"],
  teamSizeMaxIssue: ConfigurationIssueCode | undefined,
): ConfigurationIssueCode | undefined {
  if (groupRule.kind === "ratio") {
    return groupRule.min > 0 && groupRule.min <= 1 ? undefined : "outOfRange";
  }
  return (
    integerIssue(groupRule.min, 1) ??
    (teamSizeMaxIssue === undefined && groupRule.min > teamSize.max ? "exceedsTeamSize" : undefined)
  );
}

// Everything numeric or cross-field the validator cannot say about a
// Configuration, in field order. The one check every Configuration write runs;
// each field reports at most one issue.
export function configurationIssues(config: Configuration): ConfigurationIssue[] {
  const issues: ConfigurationIssue[] = [];
  const report: Report = (path, code) => {
    if (code !== undefined) issues.push({ path, code });
  };

  if (!isTimezone(config.timezone)) report("timezone", "unknownTimezone");

  const { tiers, groupRule } = config.scoring;
  tierIssues(tiers, report);

  const teamSize = rangeIssues(config.teamSize, 1, 1);
  report("scoring.groupRule.min", groupRuleIssue(groupRule, config.teamSize, teamSize.max));

  const evidence = rangeIssues(config.entry.evidencePerParticipation, 0, 1);
  report("entry.evidencePerParticipation.min", evidence.min);
  report("entry.evidencePerParticipation.max", evidence.max);

  config.caps.forEach((cap, i) => report(`caps.${i}.max`, integerIssue(cap.max, 1)));

  report("teamSize.min", teamSize.min);
  report("teamSize.max", teamSize.max);

  return issues;
}

// A Tier key derived from its label: diacritics stripped, camelCased on every
// run of non-letters and non-digits, `tier` when nothing is left, and suffixed
// with the first free integer from 2 when `existingKeys` already holds it.
export function tierKey(label: string, existingKeys: readonly string[]): string {
  const words = label
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== "");
  const base =
    words
      .map((word, i) =>
        i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
      )
      .join("") || "tier";

  if (!existingKeys.includes(base)) return base;
  for (let n = 2; ; n++) {
    if (!existingKeys.includes(`${base}${n}`)) return `${base}${n}`;
  }
}
