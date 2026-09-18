import type { Configuration } from "./competitionConfig";

// The two real formats, as a TypeScript constant typed against the same
// validator the rows use ([ADR-0002](../../../docs/adr/0002-competition-rules-as-configuration.md)):
// a preset is a starting point developers ship, not editable shared state, so
// there is no `presets` table. Creating a Competition copies `config` onto the
// row, which then owns it — editing a preset here never touches a live
// Competition. The creation mutation itself is a separate issue.
//
// PLACEHOLDERS — the v1 source is not in this repo and docs/storage-schema.md's
// grounding table leaves these ungrounded (it shows the 2025 team cap as "N" and
// team size as "2025 bounds" / "2026 bounds"). Every value below marked
// "placeholder" is a small non-zero integer standing in for a real number and is
// expected to be replaced once the 2025/2026 rules are to hand. Everything else
// is taken straight from that table.

// Identical in both presets, per the grounding table's "same points" note for
// the 2026 column. Point amounts are placeholders.
const TIERS: Configuration["scoring"]["tiers"] = [
  { key: "base", label: "Base", points: { individual: 1, group: 2 } },
  { key: "advanced", label: "Advanced", points: { individual: 3, group: 5 } },
];

export const PRESETS: Record<
  "2025" | "2026",
  { label: string; description: string; config: Configuration }
> = {
  "2025": {
    label: "Urban Legends 2025",
    description:
      "Last year's format: a ratio group rule and a single daily cap on team entries.",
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
      // `max` is a placeholder: the grounding table shows this cap as "N".
      caps: [{ scope: "team", window: "day", max: 3, counts: "all" }],
      // Placeholder bounds.
      teamSize: { min: 2, max: 5 },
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
      caps: [
        { scope: "user", window: "day", max: 1, counts: "all" },
        { scope: "team", window: "week", max: 2, counts: "group" },
      ],
      // Placeholder bounds.
      teamSize: { min: 2, max: 4 },
    },
  },
};
