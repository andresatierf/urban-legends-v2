# Design spec

The locked design for Urban Legends on web and mobile: **modern, clean, quiet**, WCAG 2.2 AA in both themes, fully keyboard navigable on web. Build issues slice from this spec; a design that departs from it needs a written reason and an edit here first.

Decided on the [design system map](https://github.com/andresatierf/urban-legends-v2/issues/238). Each file links the tickets that hold the reasoning. Terms follow `CONTEXT.md`; product truth for design work is in [`PRODUCT.md`](../../PRODUCT.md).

| File                                                 | What it fixes                                                                                                                       |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| [`principles.md`](principles.md)                     | The twelve rules that define "quiet", each with a check                                                                             |
| [`tokens.md`](tokens.md)                             | Every token in [`packages/tokens/tokens.css`](../../packages/tokens/tokens.css), its use, the per-app values and the contrast pairs |
| [`components.md`](components.md)                     | The component inventory: primitives, patterns, domain components, shell                                                             |
| [`accessibility-web.md`](accessibility-web.md)       | The keyboard and focus contract every web screen honours                                                                            |
| [`accessibility-mobile.md`](accessibility-mobile.md) | The accessibility contract every mobile screen honours                                                                              |
| [`screens.md`](screens.md)                           | Per-screen-family direction, with the prototypes linked                                                                             |
| [`enforcement.md`](enforcement.md)                   | How AA and the contracts are kept from regressing, with the manual checklists                                                       |

Related decisions: [ADR-0005](../adr/0005-no-shared-ui-package-yet.md) (no shared UI package), [ADR-0008](../adr/0008-tailwind-v4-uniwind-and-shared-tokens.md) and [ADR-0012](../adr/0012-shared-tokens-beyond-colour.md) (shared tokens), [ADR-0013](../adr/0013-base-ui-form-controls-on-web.md) (Base UI form controls on web). Screen trees and navigation live in [`docs/layouts/`](../layouts/) and stand.

## Visual language: Coupon

A jet-age ticket wallet, chosen in [Prototype: visual direction in light and dark](https://github.com/andresatierf/urban-legends-v2/issues/242) (prototype on branch [`prototype/visual-direction`](https://github.com/andresatierf/urban-legends-v2/tree/prototype/visual-direction), `?variant=coupon`).

- **Accent**: carrier navy, for primary actions, links, focus and selection. Nothing else is coloured unless it carries a status.
- **Neutrals**: crisp coupon white with cool navy-tinted greys; text is carbon navy. The dark theme is a navy night-flight ground, not neutral black, with floating layers one step lighter.
- **Statuses**: danger is the carrier-red **VOID stamp** (Reversals and rejections cancel visibly; they never disappear), success green, warning amber, info carbon violet. Each status is a mark colour on a `-subtle` tint.
- **Type**: Atkinson Hyperlegible Next, one family, five sizes and two weights. Points, ranks and counts use its tabular figures.
- **Shape**: 10px coupon corners on controls, cards and floating layers; 6px on shapes nested inside them.
- **Depth**: flat pages. One soft shadow in light for floating layers; in dark, a lighter surface instead.

## Names: principles vs tokens

The principles speak of an **accent** and a **danger** colour; the tokens keep shadcn's names because every shadcn and Base UI component reads them.

| Principle term                 | Token                              | Note                                                                                                  |
| ------------------------------ | ---------------------------------- | ----------------------------------------------------------------------------------------------------- |
| accent (interactive, selected) | `--primary`                        | Buttons, links, focus ring, selection marks                                                           |
| hover / highlight tint         | `--accent`                         | Not the principle's accent: a neutral-blue tint for hover, highlighted items and the active rail link |
| danger                         | `--destructive`                    | The VOID red; focus ring `--ring-danger`                                                              |
| success, warning, info         | `--success`, `--warning`, `--info` | Each with `-subtle`                                                                                   |

## Platform split

Each app keeps its own components (ADR-0005); only names and specs are shared. Where a component exists on both platforms it has one name. Web is keyboard-first on Base UI and shadcn, restyled and extended; mobile gets native equivalents: 48pt targets, screen-reader focus and announcements, the largest font scale.

## Out of scope

Command palette and global shortcuts; illustrations, mascots and decorative imagery; logo, rebrand and marketing pages.
