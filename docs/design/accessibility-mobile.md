# Accessibility contract: mobile

The accessibility contract every mobile screen honours. It mirrors [`accessibility-web.md`](accessibility-web.md) wherever a web rule exists. Decided in [Accessibility contract for mobile](https://github.com/andresatierf/urban-legends-v2/issues/244), grounded in [Task: audit the current UI for accessibility and keyboard use](https://github.com/andresatierf/urban-legends-v2/issues/239) and [Research: WCAG 2.2 AA coverage in Base UI and React Native](https://github.com/andresatierf/urban-legends-v2/issues/240). How it is checked: [`enforcement.md`](enforcement.md).

**What React Native gives us.** RN 0.86 has the APIs (`role`, `aria-*`, `AccessibilityInfo`, `hitSlop`), but nothing is automatic. Uniwind has no reduced-motion support, and its `rem` is a fixed build-time number, so fixed heights around text clip at large font scales.

## Touch targets

- Every control's target is **at least 48pt × 48pt on both platforms**, including padding. Buttons, inputs, choices and rows use `min-h-12`, never a fixed `h-*`.
- Only icon-only controls and inline text links may look smaller; they reach 48 with `hitSlop`, which never overlaps a neighbouring target. Nothing is visibly smaller than 24pt.

## Roles and labels

- **`role` and `aria-*` only**, matching the web vocabulary. Never the `accessibility*` props they replace (`accessibilityHint`, `accessibilityLanguage` and the Large Content Viewer pair `accessibilityShowsLargeContentViewer` / `accessibilityLargeContentTitle` stay: they have no `aria-*` replacement).
- **A row that navigates is one `link` stop** with a short summarising `aria-label` ("Tier 2, 3 Dec, Pending, 2 of 3 fulfilled"). Elements inside it, such as `UserIdentity`, are hidden from the screen reader.
- **Row actions**: up to two inline actions, then a "More actions for {name}" menu. Each names its subject ("Accept Ana", "Request to join {Team}"). No action exists only behind swipe or long-press.
- **Choices** are real `radio` and `checkbox` controls in a labelled `radiogroup` (Tier, JoinPolicy, theme, language, timezone, invitee). Selection shows a mark that isn't colour: ✓ for checkboxes, a filled dot for radios. A border colour is never the only cue. "Current" items carry a visible text label.
- Icon-only controls follow principle 6 and carry an `aria-label`.
- A heading is never nested inside a link (the MissionClaim screen's Mission title is a heading followed by a separate link).

## Disabled with a reason

Controls such as Claim and Leave use `aria-disabled`, stay reachable by the screen reader, and show the reason as visible text; the same text goes in `accessibilityHint`. Native `disabled` is used only while a request is in flight, together with `aria-busy`.

## Largest font scale

iOS AX5, Android at its largest font and display size.

- **Nothing truncates.** No `numberOfLines`, except a single-line name inside a row whose label already carries the full name.
- **Text wraps.** Every `Text` in a horizontal row can shrink (`flex-1` / `shrink`); metadata rows `flex-wrap`.
- **No fixed size around text**: `min-h-*` / `min-w-*` (the Standings rank too). Icons beside text are sized with Uniwind `fontScale()`, never `fontSize`.
- **Everything scrolls**: every screen, every Sheet (with a max height), Sign in and the full-screen EmptyState.
- **Font scale is never capped**, except tab labels and the header badge, which set `maxFontSizeMultiplier` and pair with iOS's Large Content Viewer.

## Screen-reader focus

- **Pushes and modal screens** keep the platform default, which focuses the header. Every screen sets a title.
- **Sheets**: on open, focus goes to the sheet's title; on close, back to the trigger; if it is gone, to whatever replaced it, failing that the screen heading.
- A control that removes itself **hands focus forward** by the web rules (Remove member, Withdraw).
- After a scroll-to (`?focus=ledger`, `?invite=`), focus moves to the target heading or row.
- **Changing the language** keeps the user on Settings with focus on the chosen language; it never remounts the navigator.

## Announcements

Same rule as web: **announce the results of what the user just did, never changes they didn't cause.**

- **Field errors** go on their field (marked invalid, error in its hint), and focus moves to the first one. A refusal for the whole form renders at the top of the form and takes focus. Refusals are never only spoken.
- **Successes**: a submit from a modal closes it and announces the outcome ("Entry recorded"). In-screen results are announced politely: upload progress, filter changes ("Showing Closed"), Show more ("10 more shown"), Mark all read, selection changes in a form.
- **How**: one shared `announce()` helper calling `AccessibilityInfo.announceForAccessibility` on both platforms; focus moves with `setAccessibilityFocus`. Live regions are not relied on (Android-only, and silent for newly mounted nodes).
- Live data stays silent: the unread count, re-ranking, Convex updates.

## Tab bar and header

- **Tabs** are label-only with explicit active **and** inactive tints from tokens (no React Navigation defaults). They read "Home, tab, selected, 1 of 5". The active tab is marked by weight or an indicator as well as colour.
- **Bell**: one `link` stop, "Inbox, 3 unread". The badge is hidden from the screen reader and its text scale is capped.
- **Avatar**: one `link` stop, "Profile".
- Tabs, bell and avatar have 48pt targets and the Large Content Viewer.

## Modals, sheets and the keyboard

- Every `presentation: "modal"` screen has a visible, named **Cancel** at the top left. A swipe is never the only way to dismiss.
- The focused input and the submit action stay above the keyboard: form `ScrollView`s use `automaticallyAdjustKeyboardInsets`, and Sheets avoid the keyboard.
- Confirm sheets put **Cancel first** in reading order, then the confirming action.
- A Sheet is an RN `Modal`, which scopes VoiceOver and TalkBack to it; it has a title and a Cancel.
- A detail screen's pinned footer action (see [`screens.md`](screens.md#detail-pages-one-column)) comes after the content in focus order and is not scale-capped.

## Orientation

The portrait lock is removed: both orientations on phones and tablets. Every screen is a single scrolling column, so 1.3.4 passes.

## Motion

Under the OS Reduce Motion setting, read with a `useReduceMotion()` hook, movement is removed and only opacity changes remain: Sheets fade instead of sliding, and `scrollTo` is not animated.

## External keyboard and order

- Focus order is the visual order, which is the layout order. `experimental_accessibilityOrder` is never used.
- With an external keyboard (Full Keyboard Access on iOS, Tab and arrows on Android), every pressable shows a visible focus state: the native highlight where it exists, otherwise the 2px `--ring` outline.
- Mobile defines no shortcuts.

## Bold Text

iOS Bold Text doesn't affect custom font families. When `isBoldTextEnabled` is on, text styles step up one weight within the two weights of principle 8.
