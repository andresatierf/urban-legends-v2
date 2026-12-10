import { type Configuration, type ConfigurationIssue, tierKey } from "@urban-legends/domain";

// Pure edits to the Configuration draft `manage/configuration` holds. Each
// returns a new Configuration and never touches the one it was given.

type Tier = Configuration["scoring"]["tiers"][number];

function withTiers(config: Configuration, tiers: Tier[]): Configuration {
  return { ...config, scoring: { ...config.scoring, tiers } };
}

/** Appends a Tier keyed from `label`, unique among the draft's keys. Its key never changes after. */
export function addTier(config: Configuration, label: string): Configuration {
  const { tiers } = config.scoring;
  const key = tierKey(
    label,
    tiers.map((tier) => tier.key),
  );
  return withTiers(config, [...tiers, { key, label, points: { individual: 1, group: 10 } }]);
}

/** Swaps the Tier at `index` with its neighbour `delta` away (-1 up, 1 down). */
export function moveTier(config: Configuration, index: number, delta: -1 | 1): Configuration {
  const tiers = [...config.scoring.tiers];
  const [a, b] = [tiers[index], tiers[index + delta]];
  if (a === undefined || b === undefined) return config;
  tiers[index] = b;
  tiers[index + delta] = a;
  return withTiers(config, tiers);
}

export function removeTier(config: Configuration, index: number): Configuration {
  return withTiers(
    config,
    config.scoring.tiers.filter((_, i) => i !== index),
  );
}

export function addCap(config: Configuration): Configuration {
  return {
    ...config,
    caps: [...config.caps, { scope: "team", window: "day", max: 1, counts: "all" }],
  };
}

export function removeCap(config: Configuration, index: number): Configuration {
  return { ...config, caps: config.caps.filter((_, i) => i !== index) };
}

/**
 * Puts back every `base` Tier the draft dropped, each at its index in `base`
 * (clamped to the draft's length), for a `tierInUse` refusal. The refusal is
 * bare, so every dropped Tier returns, not only the one an Entry holds. Kept
 * Tiers keep their edits.
 */
export function restoreRemovedTiers(
  draft: Configuration,
  base: Configuration,
): { config: Configuration; restored: Tier[] } {
  const kept = new Set(draft.scoring.tiers.map((tier) => tier.key));
  const tiers = [...draft.scoring.tiers];
  const restored: Tier[] = [];
  base.scoring.tiers.forEach((tier, index) => {
    if (kept.has(tier.key)) return;
    tiers.splice(Math.min(index, tiers.length), 0, tier);
    restored.push(tier);
  });
  return { config: withTiers(draft, tiers), restored };
}

/** The issue reported at exactly `path`, if any. */
export function issueAt(
  issues: readonly ConfigurationIssue[],
  path: string,
): ConfigurationIssue | undefined {
  return issues.find((issue) => issue.path === path);
}
