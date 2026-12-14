# Accessibility contract: web

The keyboard and focus contract every web screen honours, on top of WCAG 2.2 AA in both themes. Decided in [Keyboard and focus contract for web](https://github.com/andresatierf/urban-legends-v2/issues/243), grounded in [Task: audit the current UI for accessibility and keyboard use](https://github.com/andresatierf/urban-legends-v2/issues/239) and [Research: WCAG 2.2 AA coverage in Base UI and React Native](https://github.com/andresatierf/urban-legends-v2/issues/240). How it is checked: [`enforcement.md`](enforcement.md).

**What Base UI gives us and what we own.** Base UI sets roles, ARIA and the APG keyboard model for its widgets (arrow keys, Home/End, typeahead, Esc) and traps and returns focus in its dialogs. We own all focus styling (including highlighted items, which `:focus-visible` misses), accessible names, the skip link, route-change focus and titles (TanStack Router does neither), and live regions beyond Toast. Base UI Tooltip is visual only.

## Focus indicator

- **One shape**: a solid 2px outline, offset 2px, on `:focus-visible`, for every focusable element (links, rail items, buttons, inputs, checkboxes, radios, thumbnails). No alpha, no per-variant widths, never a colour change alone. Inputs keep their border; the outline sits outside it.
- **The ring is the control's own colour**: `--ring` (accent) by default; `--ring-danger` on destructive buttons, destructive menu items and invalid fields (`aria-invalid`).
- **Contrast**: both rings reach ≥ 3:1 against every surface they sit on (background, card, popover, muted, accent) in both themes; measured values in [`tokens.md`](tokens.md#contrast).
- **Highlighted items** in Menu, Select and Combobox (`[data-highlighted]`) get the same 2px ring **inset** (`outline-offset: -2px`) over a neutral `--accent` tint, never an accent fill; danger-coloured on destructive items.

## Focus not obscured (2.4.11)

- `<main>` scrolls in its own box, so the phone header and bottom nav never overlap it. No sticky or fixed element sits inside `main`'s scroll area; one that ever does must set a matching `scroll-padding`.
- On phones, toasts sit above the bottom nav and never cover it or the lowest controls in `main`.

## Skip link and shell order

- One **"Skip to content"** link is the first Tab stop on every shell route, visible only while focused, targeting `<main>` (`id`, `tabIndex=-1`). There is no second skip link.
- DOM order is visual order. Desktop: skip link → rail (switcher, sections, avatar, Inbox) → main. Phones: skip link → header (Menu, switcher, bell, avatar) → main → bottom nav. Rail, header and bottom nav are plain links reached with Tab; no arrow keys.
- **Drawer**: modal, with a visible Close. It opens with focus on the current section's link and returns focus to its opener. The Menu and More buttons carry `aria-haspopup="dialog"` and `aria-expanded`.

## Route changes and titles

- A navigation that **changes the pathname** moves focus to the new page's `h1` (`tabIndex=-1`, no visible ring on it). A search-parameter change (filters, Show more) does not move focus.
- So the `h1` **renders immediately**, before data loads. Loading and error states sit below it and never replace it.
- `document.title` is **"{Page} · {Competition} · Urban Legends"**, dropping the middle part outside a Competition. The page part uses the `h1`'s words; detail pages use the subject's name.

## Dialogs

- **Initial focus**: confirm and alert dialogs focus Cancel; form dialogs focus the first field; the Evidence viewer focuses Close.
- **Return focus**: to the trigger; if it is gone, to whatever replaced it (the new status, the next step); failing that, the page `h1`. Never `<body>`.
- **Size**: capped at `100dvh` minus a margin with a scrolling body, so actions stay reachable at 400% zoom.
- **Dismissal**: Esc always closes. A click outside closes only when the dialog holds no unsaved input.

## Controls that remove themselves

The control that removed itself hands focus forward, never to `<body>`:

- Remove a Tier or Cap: the next row's equivalent control, else Add.
- Show more: the first newly loaded row. When nothing is left, the button becomes an "All N shown" line, which keeps focus.
- Inline Edit: the form's first field. Save or Cancel returns focus to Edit.
- Move up or down: focus stays on the moved row's control. The controls at the ends stay focusable and do nothing.
- Anything else: the page `h1`.

## Arrow keys, lists and row actions

- Arrow keys work **only inside ARIA composite widgets** from Base UI (Menu, Select, Combobox, RadioGroup). Lists, Standings and the Ledger are not grids: no roving tabindex, each interactive element is its own Tab stop. A future Ledger `<table>` stays a plain table, not `role=grid`.
- **Row actions**: one primary link on the row's name; the row itself is not clickable. Up to **two inline actions**, then an "Actions for {name}" menu. Every inline action's accessible name includes the row's subject ("Accept Ana's request").

## Forms

- On submit with errors, **focus moves to the first invalid field**; its `aria-describedby` reads the error. No extra live region, no error summary box. After the first submit, errors update as you type and are not announced per keystroke.
- A server refusal tied to a field (a taken name) goes on that field and focuses it. A refusal for the whole form is an InlineAlert (`role=alert`) above the actions, and focus moves to it.
- **Submit is never disabled for validation.** Configuration's Save stays enabled and focuses the first issue.
- **Disabled with a reason** (Claim, Leave, the viewer's own Admin checkbox): `aria-disabled="true"`, focusable and inert, with a visible reason linked by `aria-describedby`. A `title` tooltip is never the only explanation. Native `disabled` only while a request is in flight.

## Toasts and announcements

- Toasts report the outcome of an action the user just took. They never take focus, are polite, auto-dismiss and carry **no actions** (no Undo). The container label is localised and **Sonner's Alt+T hotkey is off**.
- When a result changes without a route change, the polite **StatusLine** announces it: search results ("12 results"), filters ("No Entries match"), Show more ("10 more shown"), uploads ("Uploading 2 of 4").
- **Rule**: announce the results of what the user just did, never changes they didn't cause. Live re-ranking in Standings and other live data stay silent.

## No global shortcuts

No application-defined shortcuts: no single-character keys, no Alt or Ctrl combinations. The only keys are each widget's standard ones: Tab, Shift+Tab, Enter and Space, arrow keys and Home/End inside composite widgets, Esc to close an overlay. The one exception is the review queues, below.

### Review queue shortcuts

Amended by [Speed up review: one-action Approve, informative queue rows and keyboard shortcuts](https://github.com/andresatierf/urban-legends-v2/issues/326). On a review queue page (Entries and MissionClaims):

- **J** and **K** move to the next and previous item; **A** approves the shown item; **R** opens its Reject dialog.
- They work **only while focus is inside the page** (WCAG 2.1.4: active only when the component has focus). The page's container takes focus on a click anywhere in it, so the shortcuts stay in reach after a click. Dialogs portal outside it, so keys in a dialog never trigger them.
- They never fire while typing in a field, with Alt, Ctrl or Meta held, or on key repeat.
- **Announced and discoverable**: Approve and Reject carry `aria-keyshortcuts`; a visible hint line under the queue lists all four (hidden on coarse pointers). Each outcome is announced through the StatusLine.
- After J or K beside the list, focus follows to the new item's row; on a phone item page the item's heading takes focus.

## Also required

- Every icon-only control has an `aria-label` and a Tooltip (principle 6). Tooltip never holds essential information.
- Targets are at least 24 × 24px (2.5.8); Button sizes start at 32px.
- Status is never colour alone (1.4.1); Badges always carry text.
- `<html lang>` follows the locale; the LanguageToggle segments carry their own `lang`.
- Reflow at 320px and 200% text with PT copy: heights are `min-h`, labels wrap.
- Reduced motion: movement is removed, opacity changes remain (principle 9).
