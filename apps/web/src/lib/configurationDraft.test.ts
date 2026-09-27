import { describe, expect, test } from "bun:test";
import { PRESETS } from "@urban-legends/domain";
import { addTier, moveTier, removeTier, restoreRemovedTiers } from "./configurationDraft";

const base = PRESETS["2026"].config;
const keys = (config: typeof base) => config.scoring.tiers.map((tier) => tier.key);

describe("addTier", () => {
  test("appends a Tier keyed from its label, with default points", () => {
    const next = addTier(base, "Night Run");
    expect(next.scoring.tiers.at(-1)).toEqual({
      key: "nightRun",
      label: "Night Run",
      points: { individual: 1, group: 10 },
    });
    expect(base.scoring.tiers).toHaveLength(2);
  });

  test("suffixes a key the draft already holds", () => {
    expect(keys(addTier(base, "Regular"))).toEqual(["regular", "urbanSports", "regular2"]);
  });
});

describe("moveTier", () => {
  test("moves a Tier down and back up", () => {
    const down = moveTier(base, 0, 1);
    expect(keys(down)).toEqual(["urbanSports", "regular"]);
    expect(keys(moveTier(down, 1, -1))).toEqual(["regular", "urbanSports"]);
  });
});

describe("restoreRemovedTiers", () => {
  const three = addTier(base, "Night Run");

  test("puts one removed Tier back at its base index, leaving edits to the kept ones", () => {
    const edited = removeTier(three, 1);
    edited.scoring.tiers[0] = { ...edited.scoring.tiers[0]!, points: { individual: 9, group: 90 } };

    const { config, restored } = restoreRemovedTiers(edited, three);

    expect(restored.map((tier) => tier.key)).toEqual(["urbanSports"]);
    expect(keys(config)).toEqual(["regular", "urbanSports", "nightRun"]);
    expect(config.scoring.tiers[0]!.points).toEqual({ individual: 9, group: 90 });
  });

  test("puts every removed Tier back, since the refusal cannot say which one is held", () => {
    const edited = removeTier(removeTier(three, 2), 0);
    edited.scoring.tiers[0] = { ...edited.scoring.tiers[0]!, label: "Sports" };

    const { config, restored } = restoreRemovedTiers(edited, three);

    expect(restored.map((tier) => tier.key)).toEqual(["regular", "nightRun"]);
    expect(keys(config)).toEqual(["regular", "urbanSports", "nightRun"]);
    expect(config.scoring.tiers[1]!.label).toBe("Sports");
  });
});
