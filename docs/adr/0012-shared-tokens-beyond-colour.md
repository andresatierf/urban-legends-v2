---
status: accepted
---

# The shared token file carries statuses, focus, depth and the type, radius and motion scales

Amends [ADR-0008](0008-tailwind-v4-uniwind-and-shared-tokens.md). `packages/tokens/tokens.css` stops being "the 19 semantic colours plus `--radius`" and becomes the whole shared token set of the design spec ([`docs/design/tokens.md`](../design/tokens.md)):

- **Colours** under shadcn's names (the design principles' "accent" is `--primary`, "danger" is `--destructive`), plus `--destructive-foreground`, four statuses (`--destructive`, `--success`, `--warning`, `--info`) each with a `-subtle` background, and `--scrim`.
- **Focus rings as aliases**: `--ring: var(--primary)` and `--ring-danger: var(--destructive)`, so a ring is always its control's own colour and stays AA when the palette moves.
- **One `--elevation`**, a shadow in light and `none` in dark.
- **Scales**: type (`--type-{caption,body,lead,title,heading}` with `-leading`), weights (`--weight-regular`, `--weight-semibold`), `--radius` and motion (`--motion-fast`, `--motion-base`, `--motion-ease`). They are named outside Tailwind's theme namespaces, so each app maps them in its own `@theme inline` without self-reference, and resets Tailwind's default `--text-*` and `--font-weight-*` so off-scale classes stop existing.

What ADR-0008 kept per app changes too: `sidebar-*` and `chart-*` are **deleted** (nothing charted then; for charts see the amendment below; the rail is a flat surface on the shared tokens), and the font becomes **Atkinson Hyperlegible Next** on both apps, one family with no `--font-heading`. The font family and `--row-height` (40px web, 48pt mobile) stay in each app's stylesheet. The file shape, the `@variant dark` block, the per-app `@theme inline` and the light/dark/system mechanism are unchanged.

**Mobile native colour props** (navigator chrome, tab bar, Switch tints) read tokens through Uniwind's `useCSSVariable`, which returns the sRGB values Uniwind compiles from `tokens.css`. React Native has no `oklch`, but there is no generated second token file and no hand-written hex.

Decided on the [design system map](https://github.com/andresatierf/urban-legends-v2/issues/238), in [Token set: semantic tokens, names and scales](https://github.com/andresatierf/urban-legends-v2/issues/246) and [Task: write the design spec in docs/design/](https://github.com/andresatierf/urban-legends-v2/issues/256).

## Considered options

- **Grow the shared file** (chosen): statuses, rings and scales are as cross-platform as the colours; one file keeps both apps and the contrast check on the same values.
- **Keep scales per app**: two copies of the type and motion scales to keep in step by hand, which is the drift ADR-0008 set out to avoid.
- **Principle names in CSS** (`--accent` as the interactive colour, `--danger`): reads better against `principles.md`, but every shadcn and Base UI component reads shadcn's names, so it means renaming inside vendored components forever. The spec documents the mapping instead.
- **A generated sRGB token file for mobile**: rejected; Uniwind already compiles `oklch` to sRGB and `useCSSVariable` exposes it, so a generator would be a second source to keep in sync.
- **Keep Atkinson Hyperlegible Mono for figures**: it has no `tnum` feature and wider digits, and on mobile it needs a family swap rather than a feature switch; Next's `tabular-nums` aligns columns in the same face.

## Consequences

- Both apps change colour as soon as `tokens.css` changes; the components that use the new tokens and the resets arrive in build issues.
- A new foreground or surface token must be added to the contrast check's pair table, or CI fails ([`docs/design/enforcement.md`](../design/enforcement.md)).
- A token read natively on mobile is listed in `CHROME_TOKENS`, whose test checks it is declared in both themes.
- Aliases are declared in both the light block and the dark block, so Uniwind's per-theme compile resolves them without relying on cross-theme `var()` lookups.

## Amendment: charts use emphasis, not categorical colour

The Overview's Points over time chart ([#323](https://github.com/andresatierf/urban-legends-v2/issues/323), [#328](https://github.com/andresatierf/urban-legends-v2/issues/328)) means something now charts. `chart-*` stays deleted and no chart token is added:

- **Emphasis, never categorical colour.** A chart has two roles: the viewer's Team, drawn as a thick `--primary` line labelled at its right end with its name and total, and every other Team, a thin `--muted-foreground` line. A Spectator or manager has no Team, so every line is muted. A hovered or focused line is raised (`--foreground`, thicker, the rest dimmed) and the tooltip names its Team, so any Team can be followed without a colour of its own. There is no legend. Teams stay identified by name, as the tokens rule says, and every colour used is an existing token already in the contrast pair table.
- **TanStack Charts is the chart library** (`@tanstack/charts`). Paint accepts CSS custom properties, so lines read the shared tokens and follow light and dark with no rebuild. Keyboard focus and an announced tooltip are built in. It was chosen partly because its React Native adapter's peers (`react-native` ^0.86, `react-native-svg` ≥ 15.15.4 < 16) fit the mobile app's versions, so the mobile chart can use the same definitions. That adapter is marked experimental and needs device-level checks before it ships.

Considered: **a categorical palette** (`chart-1` … `chart-5`) runs out before the Teams do, cannot meet contrast on every pairing in both themes, and needs a legend that colour-blind viewers cannot use.
