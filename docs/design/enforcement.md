# Enforcement

How WCAG 2.2 AA and the [web](accessibility-web.md) and [mobile](accessibility-mobile.md) contracts are kept from regressing. Decided in [Enforcement: keeping AA and keyboard coverage from regressing](https://github.com/andresatierf/urban-legends-v2/issues/247).

Starting point (2026-12-07): no CI and no linter. Web e2e is Playwright with one worker, a local Convex backend and Clerk test sign-in. Mobile tests are jest-expo with RNTL 13; Uniwind `className` does nothing under Jest. The audit branch `research/ui-a11y-audit` has `a11y-audit.e2e.ts`, `a11y-focus.e2e.ts` and a culori `contrast.mjs` to build on.

## Where checks run

| Check                                                                                                                           | Where                                                                  | When                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| oxlint (with the contracts plugin), `oxfmt --check`, typecheck, unit tests, token contrast                                      | **CI**: a new GitHub Actions workflow                                  | Every PR, blocking                                                             |
| Git hooks (`lefthook.yml`): oxfmt (fixes and re-stages), oxlint, Conventional Commits subject; typecheck and fallow before push | **Local**, installed by `bun install`                                  | Every commit and push; skip once with `LEFTHOOK=0`. CI stays the gate          |
| Playwright e2e: axe and `keyboard.e2e.ts`                                                                                       | **Local**, before merge (needs Clerk secrets and the local backend)    | Every build issue's definition of done                                         |
| Web keyboard pass                                                                                                               | The agent implementing the build issue, through the Playwright browser | Every PR that changes a screen; the maintainer spot-checks before each release |
| Mobile on-device pass                                                                                                           | The maintainer                                                         | When the mobile restyle lands, then before each release                        |

Running e2e in CI can be a later effort.

## Token contrast check

A `bun test` in `packages/tokens` parses `tokens.css` in both themes, resolves aliases, gamut-maps to sRGB and alpha-blends with culori, and checks an **explicit pair table**: text ≥ 4.5:1, non-text ≥ 3:1. The table holds every pair in [`tokens.md`](tokens.md#contrast): text on each surface, muted text, links, `--primary-foreground` on `--primary`, `--destructive-foreground` on `--destructive`, each `--{status}` on `--{status}-subtle` and on `--background`, field borders, and `--ring` / `--ring-danger` on background, card, popover, muted and accent. A new foreground or surface token fails the check until it is added to the table: the table is the contract. Uniwind compiles `oklch` to sRGB with culori, so this one check covers mobile too.

## axe on web

One spec, grown from the audit's.

- **Routes**: every route in the `docs/layouts/` screen tree, with seeded data covering each role's view.
- **Overlays**: one open overlay of each type (Dialog, Menu, Select, Combobox, Drawer, toast).
- **Themes and locale**: light and dark, EN only.
- **Rules**: tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, axe-core pinned at ≥ 4.11.1. No rule disabled globally; exceptions are per rule and per selector, each with a linked issue.
- **Exceptions**: one, for third-party markup our code cannot change.
  - Clerk's development-mode overlay on `/sign-in` and `/sign-up` (#319). A Clerk development instance draws a dotted "Development mode" pattern behind the card footer's "Secured by" and "Development mode" lines. axe takes the overlay's warning colour as their background and reports `color-contrast`; on screen they sit on the footer surface. `axe.e2e.ts` excludes the overlay's siblings (`[data-clerk-dev-mode-overlay] ~ *`) on those two scans. A production instance renders no overlay, so there the selector matches nothing and the whole footer is scanned. Clerk's own colours come from the Coupon tokens through `appearance.variables` (`apps/web/src/lib/clerkAppearance.ts`), so the rest of its components pass in both themes.

## Keyboard contract tests on web

`keyboard.e2e.ts`, with shared helpers, on one representative route per screen family:

- the skip link is the first Tab stop and moves focus to `main`;
- after a route change the `h1` has focus and the title reads "Page · Competition · Urban Legends";
- the focused control has a computed 2px solid outline with a 2px offset reaching ≥ 3:1 against its surface (axe does not check focus contrast);
- highlighted Menu, Select and Combobox items show the inset ring;
- removing a row or closing a dialog never leaves focus on `<body>`;
- on submit, focus goes to the first invalid field, and Submit is never disabled;
- Alt+T does nothing.

## Lint

**oxlint** with a local JS plugin, `tools/oxlint-plugin-contracts`, loaded through `jsPlugins`: one rule per contract item, each message naming the clause it enforces in `docs/design/`. Separate rule sets for web and mobile.

| Web                                                                 | Mobile                                                                          |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| No alpha on focus styles (`ring-*/NN`, `outline-*/NN`)              | No `accessibility*` props (except `accessibilityHint`, `accessibilityLanguage`) |
| No `outline-none` without the ring utility                          | No `numberOfLines` / `maxFontSizeMultiplier` outside the tab bar and badge      |
| No arbitrary spacing, no spacing steps outside 1, 2, 3, 4, 6, 8, 12 | No `AccessibilityInfo.announceForAccessibility` outside `announce()`            |
| No `shadow-*` outside the floating-layer components                 | In `test/**`, no queries by `testID`                                            |
| No `disabled` on a submit button                                    |                                                                                 |
| No `toast(` with an `action`                                        |                                                                                 |
| No `toast.error` / `toast.warning` (no error toasts)                |                                                                                 |
| No icon-only `<button>` without `aria-label` (best effort)          |                                                                                 |

- **Floating layers**: the shadow and `outline-none` rules are off for the floating-layer components themselves (`components/ui/{combobox,dialog,drawer,menu,select,sonner,tooltip}.tsx`), which own `shadow-elevation`; their popups take focus only as a container, while the items and controls inside carry the ring.
- **Built-in rule sets**: web gets `jsx-a11y` (every rule an error), `react`, `react-hooks`, `typescript`; mobile gets `react`, `react-hooks`, `typescript` (`jsx-a11y` assumes the DOM).
- **Not linted**: fixed heights around text (too fuzzy to check lexically; the large-font manual pass covers it). Type sizes and weights need no rule: Tailwind's defaults are reset, so off-scale classes don't exist.
- **oxfmt** repo-wide, defaults plus Tailwind class sorting, landed as one reformat commit listed in `.git-blame-ignore-revs`.

## Mobile automated checks

RNTL tests query only by role, label or text, so every behaviour test also checks roles and names. Shared helpers assert on props and classes, never layout:

- `expectTarget(el)`: `min-h-12` or `hitSlop` is present;
- `expectAnnounced(msg)`: `announce()` is mocked and the call asserted;
- `expectDisabledWithReason(el)`: `aria-disabled` plus a hint.

## Rollout: a ratchet

- Every check lands **blocking** from day one.
- **axe** keeps a baseline allowlist of today's violations, by route and rule. **oxlint** keeps its baseline as one `overrides` block in `.oxlintrc.json` (by file and rule), not scattered disable comments.
- Each build issue removes its entries; nothing new may be added. The contrast check needs no baseline: the token set is all AA.

## Web keyboard pass

Run per screen-changing PR through the Playwright browser; post the result in the PR.

- [ ] Tab from the address bar: the skip link is first and lands in `main`.
- [ ] Tab through the page: order matches the visual order; every stop shows the 2px ring; nothing is hidden under the header, bottom nav or a toast.
- [ ] Every action on the page is reachable and operable with Tab, Enter, Space, arrows (inside composite widgets only) and Esc.
- [ ] Open and close each overlay: initial focus and return focus follow the contract; Esc closes.
- [ ] Remove, move or show more: focus moves forward, never to `<body>`.
- [ ] Submit a form empty: focus lands on the first invalid field and its error is read.
- [ ] Navigate away and back: focus is on the `h1`; the tab title is right.
- [ ] Switch to PT at 200% zoom and at 320px wide: nothing clips or overlaps, labels wrap.
- [ ] Repeat the ring and contrast check in dark.

## Mobile on-device pass

The audit's on-device checklist (`docs/research/ui-a11y-audit/mobile.md` §4 on `research/ui-a11y-audit`) rewritten against the mobile contract. Run each screen on **iOS with VoiceOver** and **Android with TalkBack**, then at the **largest text** (iOS AX5; Android font and display size max), in **light and dark** and **EN and PT**. Also one pass with an **external keyboard**, one with **Voice Control** ("Show names"), and one with **Reduce Motion** on. Seed long Team and display names and a Team list over 10 rows. Record pass, fail or n/a, with a screenshot of each failure.

**Global**

- [ ] Tab bar: active and inactive labels readable in both themes; reads "Home, tab, selected, 1 of 5"; the active tab is marked beyond colour; Large Content Viewer on long-press.
- [ ] Header: "Inbox, N unread, link" and "Profile, link"; nothing clips at the largest text.
- [ ] Every modal screen has a visible Cancel; Voice Control can name it.
- [ ] Sheets: focus lands on the title on open and returns to the trigger on close.
- [ ] A refusal (Create Team with a taken name) is shown, focused and announced on both platforms.
- [ ] External keyboard: every pressable shows a focus state; Enter and Space activate.
- [ ] Reduce Motion: Sheets fade, scroll-to is instant.
- [ ] Rotate: every screen works in landscape.
- [ ] Every target is at least 48pt; no visible control under 24pt.

**Per screen** (Sign in, Home, Entries, Missions, My Team, Teams, Standings, Entry, Record / Edit Entry, Fulfil Participation, Evidence, Mission, Claim Mission, MissionClaim, Team, Create / Edit Team, Inbox, Profile, Settings)

- [ ] The screen title is read first; headings are headings.
- [ ] Each navigating row is one stop with a summary label; inline actions name their subject.
- [ ] Choices announce group, state and position, and show a mark beyond colour.
- [ ] Disabled-with-reason controls are reachable and read their reason.
- [ ] At the largest text nothing truncates or overlaps, the screen scrolls, the Standings rank wraps, and a detail screen's pinned footer stays readable without hiding content.
- [ ] With the keyboard open, the focused input and submit stay visible.
- [ ] Results the user caused are announced (upload progress, Show more, Mark all read, a successful submit); live updates are silent.
- [ ] Removing or withdrawing moves focus forward; after a scroll-to, focus is on the target.
- [ ] Changing language keeps focus on the chosen language in Settings.
