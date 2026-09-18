import type { Configuration } from "./competitionConfig";

// The two real formats, as a TypeScript constant typed against the same
// validator the rows use ([ADR-0002](../../../docs/adr/0002-competition-rules-as-configuration.md)):
// a preset is a starting point developers ship, not editable shared state, so
// there is no `presets` table. Creating a Competition copies `config` onto the
// row, which then owns it — editing a preset here never touches a live
// Competition. The creation mutation itself is a separate issue.
//
// Values are taken from docs/storage-schema.md's grounding table.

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
  "2025" | "2026",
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
