---
status: accepted
---

# A Competition's rules are configuration data, not code

v1 hard-coded the format (two tiers, a ratio threshold, one daily cap) as fields and enums on the Tournament and in the scoring helper, so this year's rules (head-count group rule, weekly cap on group entries, Missions) would have meant code changes and branching. v2 stores the rules as one `config` object embedded on the Competition, validated by a single shared Convex validator: ordered tiers, a discriminated-union group rule, evidence bounds, review modes, a list of caps and team size. Developers ship named presets as a TypeScript constant typed against the same validator; creating a Competition copies a preset onto the row, which then owns it. Only the two real formats (2025, 2026) justify a configuration axis; anything hypothetical is left out.

Decided in [Format configuration shape and presets](https://github.com/andresatierf/urban-legends-v2/issues/9), with axes grounded in [Entry and Evidence model](https://github.com/andresatierf/urban-legends-v2/issues/2) and [Caps and rate-limit shape](https://github.com/andresatierf/urban-legends-v2/issues/7).

## Considered options

- **Separate `competitionConfigs` table**: adds a join for every scoring path with no benefit; the config has no life apart from its Competition.
- **Editable presets in a table**: a preset is a starting point, not shared state; propagating edits to live Competitions is exactly the surprise to avoid.
- **Optional feature-flag fields**: rejected in favour of unions with `kind` and empty lists, so every stored config is complete and readable without knowing defaults.
- **Freezing config once a Competition starts**: unnecessary because ledger rows carry amounts at approval; only removing a tier key still in use is forbidden.
