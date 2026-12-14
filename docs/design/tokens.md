# Tokens

The token set: Coupon's palette under shadcn's names, extended with statuses, focus aliases, one elevation, a scrim and named scales. The shared values live in [`packages/tokens/tokens.css`](../../packages/tokens/tokens.css), which is the source of truth; this page says what each token is for and what each app adds. Decided in [Token set: semantic tokens, names and scales](https://github.com/andresatierf/urban-legends-v2/issues/246); the file's scope is recorded in [ADR-0012](../adr/0012-shared-tokens-beyond-colour.md).

For how principle names (accent, danger) map to token names (`--primary`, `--destructive`), see the [README](README.md#names-principles-vs-tokens).

## Colour

Light / dark values, in `oklch`.

| Token                                                                 | Light                                     | Dark                                              | Use                                                                                      |
| --------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `--background`, `--card`                                              | `0.995 0.002 250`                         | `0.19 0.03 265`                                   | The page; `--card` exists only because shadcn reads it (Card is deleted)                 |
| `--foreground` and every `-foreground` of a neutral surface           | `0.22 0.04 265`                           | `0.95 0.01 255`                                   | Text                                                                                     |
| `--popover`                                                           | `1 0 0`                                   | `0.25 0.035 265`                                  | Floating layers: popover, menu, select list, dialog, sheet, toast                        |
| `--primary` / `--primary-foreground`                                  | `0.4 0.13 262` / `1 0 0`                  | `0.79 0.1 255` / `0.19 0.03 265`                  | The accent: primary buttons, links, selection marks                                      |
| `--secondary`                                                         | `0.955 0.01 255`                          | `0.26 0.035 265`                                  | Secondary button fill, the pressed LanguageToggle segment                                |
| `--muted` / `--muted-foreground`                                      | `0.962 0.008 255` / `0.47 0.03 262`       | `0.24 0.03 265` / `0.74 0.03 260`                 | Avatar ground; secondary text (meta, markers, hints)                                     |
| `--accent` / `--accent-foreground`                                    | `0.95 0.02 258` / `0.32 0.11 262`         | `0.29 0.05 262` / `0.92 0.04 255`                 | Hover and highlighted-item tint, the active rail link                                    |
| `--border`                                                            | `0.9 0.012 255`                           | `0.32 0.035 265`                                  | Hairlines: dividers, list rows, floating-layer edges (structure, not a control boundary) |
| `--input`                                                             | `0.6 0.03 260`                            | `0.55 0.04 262`                                   | Field and choice borders, ≥ 3:1 (WCAG 1.4.11)                                            |
| `--destructive` / `--destructive-foreground` / `--destructive-subtle` | `0.53 0.2 25` / `1 0 0` / `0.96 0.025 25` | `0.72 0.16 25` / `0.19 0.03 265` / `0.26 0.05 25` | Danger: the VOID red                                                                     |
| `--success` / `--success-subtle`                                      | `0.48 0.11 160` / `0.96 0.03 160`         | `0.77 0.12 160` / `0.26 0.04 160`                 | Approved, live                                                                           |
| `--warning` / `--warning-subtle`                                      | `0.53 0.13 65` / `0.965 0.04 80`          | `0.81 0.12 75` / `0.27 0.04 75`                   | Needs action from the viewer or owner                                                    |
| `--info` / `--info-subtle`                                            | `0.47 0.17 300` / `0.96 0.03 300`         | `0.76 0.12 300` / `0.26 0.05 300`                 | Waiting on someone else                                                                  |
| `--ring` / `--ring-danger`                                            | `var(--primary)` / `var(--destructive)`   | same aliases                                      | Focus rings; see [`accessibility-web.md`](accessibility-web.md#focus-indicator)          |
| `--scrim`                                                             | `0.22 0.04 265 / 0.4`                     | `0.1 0.02 265 / 0.6`                              | The solid veil behind dialogs, sheets and the drawer. No blur                            |
| `--elevation`                                                         | two soft navy shadows (see the file)      | `none`                                            | Floating layers only. In dark they rely on the lighter `--popover` step                  |

Rules:

- **Status shape.** Each status has a mark colour (text and icons) and a `-subtle` background for Badges and InlineAlerts. Only danger is ever a solid fill (the confirm step), so only it has a `-foreground`. In dark, white on the VOID red is 2.66:1, so its label is the navy ground instead.
- **Rings are aliases**, not values. A ring is always the control's own colour, and it stays AA when the palette moves.
- **No other colours.** Teams are identified by name, never colour. `chart-*` and `sidebar-*` are dropped. Charts use emphasis, not categorical colour: the viewer's Team is the one `--primary` line, every other Team `--muted-foreground`, a raised line `--foreground`, and the tooltip sits on `--popover` ([ADR-0012, amendment](../adr/0012-shared-tokens-beyond-colour.md#amendment-charts-use-emphasis-not-categorical-colour)). The rail is a flat in-page surface on `--background` / `--accent` / `--border`.

## Contrast

Every pair below passes WCAG 2 AA in both themes (checked with culori, gamut-mapped to sRGB and alpha-blended). Text pairs need ≥ 4.5:1, non-text pairs ≥ 3:1. Measured on this set:

| Pair                                                                      | Light                     | Dark                       |
| ------------------------------------------------------------------------- | ------------------------- | -------------------------- |
| `--foreground` on any neutral surface or `-subtle` tint                   | ≥ 15.0                    | ≥ 12.2                     |
| `--muted-foreground` on `--background` / `--muted` / `--popover`          | 6.73 / 6.12 / 6.83        | 8.02 / 7.15 / 6.95         |
| `--primary` on `--background` / `--popover`                               | 9.27 / 9.41               | 9.58 / 8.31                |
| `--primary-foreground` on `--primary`                                     | 9.41                      | 9.58                       |
| `--accent-foreground` on `--accent`                                       | 11.16                     | 11.19                      |
| `--destructive-foreground` on `--destructive`                             | 5.86                      | 6.95                       |
| `--{status}` on `--{status}-subtle` (destructive, success, warning, info) | 5.14 / 5.55 / 4.89 / 6.53 | 5.94 / 7.77 / 8.26 / 7.06  |
| `--{status}` on `--background` (success, warning, info, destructive)      | 6.08 / 5.38 / 7.31 / 5.78 | 9.38 / 10.09 / 8.29 / 6.95 |
| `--input` on `--background` / `--popover` (non-text)                      | 3.89 / 3.95               | 3.81 / 3.30                |
| `--ring` on background, card, popover, muted, accent (non-text)           | 8.13–9.41                 | 7.33–9.58                  |
| `--ring-danger` on the same surfaces (non-text)                           | 5.07–5.86                 | 5.32–6.95                  |

The CI contrast check in [`enforcement.md`](enforcement.md#token-contrast-check) holds this table as code. A new foreground or surface token fails the check until it is added to the table.

Two colour tokens take no pair, and are the only exemptions:

- `--border`: hairlines are structure, not a control boundary (inputs use `--input`), so WCAG 1.4.11 does not apply.
- `--scrim`: the veil behind dialogs, sheets and the drawer; their content sits on the layer's own `--popover`, never on the scrim.

A new exemption is a change to this list, with its reason.

## Scales

All shared, in `tokens.css`, under names outside Tailwind's theme namespaces so each app maps them in its own `@theme inline`.

**Type** (size / line height):

| Step    | Token            | Size | Line height | Use                                             |
| ------- | ---------------- | ---- | ----------- | ----------------------------------------------- |
| caption | `--type-caption` | 12   | 16          | Badges, counters, meta under a row              |
| body    | `--type-body`    | 14   | 20          | Everything by default                           |
| lead    | `--type-lead`    | 16   | 24          | Emphasised body, lead sentences, section intros |
| title   | `--type-title`   | 20   | 28          | Section headings (`h2`), dialog titles          |
| heading | `--type-heading` | 28   | 34          | The page `h1`                                   |

- **Weights**: `--weight-regular` 400 and `--weight-semibold` 600. No other weights.
- **Reset.** Each app's `@theme` resets Tailwind's default `--text-*` and `--font-weight-*` to `initial` and maps only these steps (`text-caption` … `text-heading`, `font-regular`, `font-semibold`), so `text-lg` and `font-medium` stop existing and principle 8 is enforced by the build.
- **Figures**: points, ranks and counts use `tabular-nums` (`fontVariant: ['tabular-nums']` on mobile). Atkinson Hyperlegible Next ships `tnum`, so dense Ledger and Standings columns align in the same font as the text beside them. Atkinson Hyperlegible Mono is not used.

**Radius**: `--radius` 10px for controls, cards and floating layers. Each app derives `--radius-sm` = 6px (`calc(var(--radius) * 0.6)`) for shapes nested inside those (menu items, checkboxes, badges) and keeps `--radius-lg` = `--radius`; `--radius-xl` and up are dropped. `rounded-full` is for avatars only.

**Motion**: `--motion-fast` 120ms (press feedback, menus, tooltips), `--motion-base` 200ms (dialogs, sheets, disclosure, toasts), one curve `--motion-ease` = `cubic-bezier(0.25, 1, 0.5, 1)`. Under reduced motion, only opacity changes remain (principle 9).

**Spacing**: no tokens. Tailwind's `--spacing: 0.25rem` multiplier is the 4px grid; use is limited to steps 1, 2, 3, 4, 6, 8 and 12 (4–48px) by lint.

**Elevation and scrim**: one `--elevation`, one `--scrim` (see Colour).

## Per app

These stay in each app's stylesheet (ADR-0008), with the same names on both.

| Token            | Web (`apps/web/src/styles.css`)                                                 | Mobile (`apps/mobile/global.css`)                                                                                |
| ---------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `--font-sans`    | `'Atkinson Hyperlegible Next Variable', sans-serif` (`@fontsource-variable`)    | `"Atkinson Hyperlegible Next"`, static 400 and 600 from `@expo-google-fonts`, embedded by the `expo-font` plugin |
| `--font-heading` | removed: one family                                                             | removed                                                                                                          |
| `--row-height`   | 40px                                                                            | 48pt (`min-h-12`)                                                                                                |
| `--color-*`      | every colour token above, including statuses, `-subtle`, `ring-danger`, `scrim` | the same set                                                                                                     |

- **Mobile native colour props** (navigator headers, lucide icon colours, `Switch` tints; the tab bar is a component and takes classes) read tokens through Uniwind's `useCSSVariable`, which returns the sRGB values Uniwind compiled from `tokens.css`. React Native has no `oklch`, so no hand-written hex and no second token file; a token read this way is listed in `CHROME_TOKENS` so its test checks it is declared in both themes.
- **Bold Text** (iOS): when `isBoldTextEnabled` is on, text steps up one weight within the two.
