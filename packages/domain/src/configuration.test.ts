import { describe, expect, test } from "bun:test";
import {
  BLANK_CONFIGURATION,
  type Configuration,
  type ConfigurationIssue,
  configurationIssues,
  PRESETS,
  tierKey,
} from "./configuration";

// A fresh copy of the 2026 Preset each call, so a row can change one field
// without touching the shared constant.
function preset2026(): Configuration {
  return structuredClone(PRESETS["2026"].config);
}

function withChange(change: (config: Configuration) => void): Configuration {
  const config = preset2026();
  change(config);
  return config;
}

describe("configurationIssues", () => {
  test.each<[string, Configuration, ConfigurationIssue]>([
    [
      "no tiers",
      withChange((c) => {
        c.scoring.tiers = [];
      }),
      { path: "scoring.tiers", code: "empty" },
    ],
    [
      "an empty tier key",
      withChange((c) => {
        c.scoring.tiers[0]!.key = "";
      }),
      { path: "scoring.tiers.0.key", code: "empty" },
    ],
    [
      "a repeated tier key",
      withChange((c) => {
        c.scoring.tiers[1]!.key = "regular";
      }),
      { path: "scoring.tiers.1.key", code: "duplicate" },
    ],
    [
      "a blank tier label",
      withChange((c) => {
        c.scoring.tiers[0]!.label = " ";
      }),
      { path: "scoring.tiers.0.label", code: "empty" },
    ],
    [
      "zero individual points",
      withChange((c) => {
        c.scoring.tiers[0]!.points.individual = 0;
      }),
      { path: "scoring.tiers.0.points.individual", code: "outOfRange" },
    ],
    [
      "fractional group points",
      withChange((c) => {
        c.scoring.tiers[0]!.points.group = 2.5;
      }),
      { path: "scoring.tiers.0.points.group", code: "notInteger" },
    ],
    [
      "a ratio min of 0",
      withChange((c) => {
        c.scoring.groupRule = { kind: "ratio", min: 0 };
      }),
      { path: "scoring.groupRule.min", code: "outOfRange" },
    ],
    [
      "a ratio min above 1",
      withChange((c) => {
        c.scoring.groupRule = { kind: "ratio", min: 1.5 };
      }),
      { path: "scoring.groupRule.min", code: "outOfRange" },
    ],
    [
      "a count min of 0",
      withChange((c) => {
        c.scoring.groupRule = { kind: "count", min: 0 };
      }),
      { path: "scoring.groupRule.min", code: "outOfRange" },
    ],
    [
      "a fractional count min",
      withChange((c) => {
        c.scoring.groupRule = { kind: "count", min: 1.5 };
      }),
      { path: "scoring.groupRule.min", code: "notInteger" },
    ],
    [
      "a count min above the team size",
      withChange((c) => {
        c.scoring.groupRule = { kind: "count", min: 6 };
      }),
      { path: "scoring.groupRule.min", code: "exceedsTeamSize" },
    ],
    [
      "a negative evidence min",
      withChange((c) => {
        c.entry.evidencePerParticipation.min = -1;
      }),
      { path: "entry.evidencePerParticipation.min", code: "outOfRange" },
    ],
    [
      "an evidence max of 0",
      withChange((c) => {
        c.entry.evidencePerParticipation = { min: 0, max: 0 };
      }),
      { path: "entry.evidencePerParticipation.max", code: "outOfRange" },
    ],
    [
      "an evidence min above its max",
      withChange((c) => {
        c.entry.evidencePerParticipation = { min: 3, max: 2 };
      }),
      { path: "entry.evidencePerParticipation.min", code: "minAboveMax" },
    ],
    [
      "a cap max of 0",
      withChange((c) => {
        c.caps[1]!.max = 0;
      }),
      { path: "caps.1.max", code: "outOfRange" },
    ],
    [
      "a team size min of 0",
      withChange((c) => {
        c.teamSize.min = 0;
      }),
      { path: "teamSize.min", code: "outOfRange" },
    ],
    [
      "a team size min above its max",
      withChange((c) => {
        c.teamSize = { min: 6, max: 5 };
      }),
      { path: "teamSize.min", code: "minAboveMax" },
    ],
    [
      "a legacy timezone alias",
      withChange((c) => {
        c.timezone = "US/Eastern";
      }),
      { path: "timezone", code: "unknownTimezone" },
    ],
  ])("%s", (_, config, issue) => {
    expect(configurationIssues(config)).toEqual([issue]);
  });

  test.each<[string, Configuration]>([
    ["the 2025 Preset", PRESETS["2025"].config],
    ["the 2026 Preset", PRESETS["2026"].config],
    ["the Blank Configuration", BLANK_CONFIGURATION("Europe/Lisbon")],
  ])("%s has no issues", (_, config) => {
    expect(configurationIssues(config)).toEqual([]);
  });
});

describe("BLANK_CONFIGURATION", () => {
  test("takes the timezone it is given", () => {
    expect(BLANK_CONFIGURATION("America/New_York").timezone).toBe("America/New_York");
  });

  test("returns a fresh object every call", () => {
    const first = BLANK_CONFIGURATION("Europe/Lisbon");
    first.scoring.tiers.push({ key: "extra", label: "Extra", points: { individual: 1, group: 1 } });
    expect(BLANK_CONFIGURATION("Europe/Lisbon").scoring.tiers).toHaveLength(1);
  });
});

describe("tierKey", () => {
  test.each<[string, string[], string]>([
    ["Urban Sports", [], "urbanSports"],
    ["  Regular  ", [], "regular"],
    ["URBAN SPORTS", [], "urbanSports"],
    ["urban-sports_club", [], "urbanSportsClub"],
    ["Ginásio ao ar livre", [], "ginasioAoArLivre"],
    ["Regular", ["regular"], "regular2"],
    ["Regular", ["regular", "regular2"], "regular3"],
    ["!!!", [], "tier"],
    ["", ["tier"], "tier2"],
  ])("%j with %j is %j", (label, existingKeys, key) => {
    expect(tierKey(label, existingKeys)).toBe(key);
  });
});
