# Components

The component inventory for web and mobile. Decided in [Component inventory: components, variants and states](https://github.com/andresatierf/urban-legends-v2/issues/248), with three settlements from [Prototype: per-screen direction for each screen family](https://github.com/andresatierf/urban-legends-v2/issues/255) (ReviewActions only where one item is in view; Reversal rows; the Facts list). It follows [`principles.md`](principles.md), [`tokens.md`](tokens.md), [`accessibility-web.md`](accessibility-web.md) and [`accessibility-mobile.md`](accessibility-mobile.md); where a component below says nothing about a behaviour, the contract governs.

## Shape

- **Three tiers**: **primitives** (Button, Input, Badge, Select, Dialog…), **patterns** (Field, ListRow, PageHeader, EmptyState, InlineAlert…), **domain components** (StandingsRow, LedgerRow…).
- **One name across platforms** where a component does the same job. Each app keeps its own code (ADR-0005); only names and specs are shared.
- Nothing is added beyond this inventory without editing it first. In particular: **no Tabs, Popover or Switch on web, no Card, no Toast on mobile.**

## Shared states

Every interactive component, both platforms.

| State                  | Look and behaviour                                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Rest                   | —                                                                                                                      |
| Hover (web only)       | `--accent` tint on `secondary`, `outline` and `ghost`. Filled variants go one step darker in light and lighter in dark |
| Pressed                | The same tint, one step stronger                                                                                       |
| Focus-visible          | The contract ring: 2px outline, 2px offset, `--ring` or `--ring-danger`                                                |
| Pending                | Label hidden, centred spinner, width locked. Native `disabled` plus `aria-busy`. The accessible name is unchanged      |
| Disabled with a reason | `aria-disabled` plus a visible reason (`aria-describedby` on web, a hint on mobile). Focusable and inert               |
| Invalid (fields)       | `aria-invalid` and the `--ring-danger` ring                                                                            |

Native `disabled` is used only while a request is in flight. Opacity is never the only signal of a disabled control.

## Primitives

### Button

Web `Button` (also styles links through `buttonVariants`); mobile `Button` and `ButtonLink` (renamed from `ActionButton` and `LinkButton`).

| Variant               | Look                                                   | Use                                                                                  |
| --------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `default`             | `--primary` fill                                       | The one primary action per view                                                      |
| `secondary`           | `--secondary` fill, no border                          | Any other button: page headers, dialog footers (Cancel), forms                       |
| `outline`             | `--border` hairline, no fill                           | Inline actions in rows and toolbars only: in-row Accept, Reverse, Show more, filters |
| `ghost`               | No fill or border                                      | Icon-only controls and menu triggers only                                            |
| `destructive-outline` | Danger text, `--ring-danger`                           | Triggers for a destructive action: Delete, Reject, Leave, Withdraw                   |
| `destructive`         | `--destructive` fill, `--destructive-foreground` label | Only the confirm step inside a ConfirmDialog or ConfirmSheet                         |

Web sizes (heights are `min-h`, so labels wrap and PT text never clips):

| Size      | Minimum height | Use                       |
| --------- | -------------- | ------------------------- |
| `default` | 36px           | Everywhere except rows    |
| `sm`      | 32px           | Inside a 40px row         |
| `icon`    | 36px           | Icon-only, default height |
| `icon-sm` | 32px           | Icon-only, in rows        |

`xs`, `icon-xs` and `lg` are deleted (`xs` is 20px, under the 24px target minimum). Mobile has one size, `min-h-12` (48pt), with the same six variants; `hitSlop` only on icon-only controls and text links.

### IconButton (web, new)

A `ghost` Button with a Tooltip and an `aria-label`. Allowed only for the icon-only set of principle 6: close, more, back, theme toggle, show/hide password, and the Inbox bell.

### TextLink (both, new)

A standalone or inline link in `--primary`, underlined. On mobile, `hitSlop` brings it to 48pt. "Open on web" carries a hint saying it leaves the app.

### Input and Textarea

- Minimum height 36px on web, 48pt on mobile. `--input` border, `--radius`, body type.
- The placeholder is never the only label.
- A Textarea grows with its content up to 8 lines, then scrolls.
- **No `maxLength`.** A limited Field shows an "N of M" counter past 80% of the limit; going over is an ordinary field error.
- On mobile, `returnKeyType` moves to the next field.

### Select (web, Base UI, new)

Replaces every native `select`: the Ledger filters, Post adjustment, Record completion, MissionForm ([ADR-0013](../adr/0013-base-ui-form-controls-on-web.md)). The trigger looks like an Input; the popup is `--popover` with `--elevation`; a highlighted item gets a neutral tint and the inset ring; the selected item shows a check icon.

### Combobox (web, Base UI)

Kept for the timezone picker only, styled like Select: the trigger shows the chosen zone, and the search input opens at the top of the popup. Not an input-as-trigger Combobox: open, Base UI would `aria-hidden` the rest of the page, focusable controls included.

### Checkbox and CheckboxGroup (web, Base UI, new)

The linked Entries picker and the Admin checkbox. 16px box, `--radius-sm`, `--input` border; checked is a `--primary` fill with a `--primary-foreground` check. The label is the click target and each row is at least 24px tall.

### RadioGroup and Radio (web, Base UI, new)

The Preset and JoinPolicy choices. A `--primary` dot; the label is the click target. Replaces `RadioOption`: a Radio has a label and a description below it, with no box around each option. Whitespace separates options; the mark shows the selection.

### Mobile choices

Radios and checkboxes are real `radio` and `checkbox` roles in a labelled `radiogroup`, with a visible mark that is not colour alone (✓ or filled dot).

### Switch (mobile only)

The native Switch stays for the push preferences. Its label is part of the same accessible stop. No Switch on web.

### FieldButton (mobile, new)

A Field-styled pressable for the Date and Time pickers and for list filters that open a Sheet. Labelled with its value; carries `aria-expanded`.

### Badge

**Status only**: the lifecycle state of the page's subject or of a row. Tones `neutral`, `success`, `warning`, `danger`, `info`, each a `-subtle` background with text in the status colour (`neutral`: `--muted` with `--muted-foreground`). No filled or outline badges, no icon. Caption size, `--radius-sm`. Markers that are not statuses (Captain, Your team, Deleted) are muted text, not badges. The one exception is the **VOID** mark on the Ledger ([LedgerRow](#domain-components)): a marker, not a status, it takes the `danger` look (`--destructive` text on `--destructive-subtle`, caption, semibold, `--radius-sm`) because a cancelled point is the Ledger's signature state.

Tone rule: **neutral** nothing to do or finished; **info** waiting on someone else; **warning** needs action from the viewer or owner; **success** approved or live; **danger** rejected.

| Subject      | neutral                                 | info         | warning    | success  | danger   |
| ------------ | --------------------------------------- | ------------ | ---------- | -------- | -------- |
| Competition  | draft, ended                            | registration |            | active   |          |
| Entry        | deleted                                 | pending      | incomplete | approved | rejected |
| MissionClaim | withdrawn                               | pending      |            | approved | rejected |
| Mission      | closed (an open Mission shows no badge) |              |            |          |          |

### Tooltip (web, Base UI, new)

Only on IconButtons, as a visual hint; the `aria-label` carries the name. No Tooltip on mobile.

### Menu (web, Base UI, restyled)

`--popover` with `--elevation`. A highlighted item gets a neutral tint and the inset ring, danger-coloured on destructive items. Used by the Switcher and the row overflow "Actions for {name}".

### Spinner / Loading (both)

Nothing for the first ~300ms, then one quiet indicator where the content will be. Loading sits below the `h1` and never replaces it.

### Avatar (inside UserIdentity)

`rounded-full`. Web: 24px in rows, 32px in the header and on Profile. Mobile: 32pt everywhere. Without a photo, an initial on `--muted`; a Deleted User shows a neutral glyph.

## Overlays

| Web                           | Mobile          | Notes                                                                                                                                                                                                                                                                                    |
| ----------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Dialog` (`sm` / `md` widths) | Modal screen    | Form dialogs. Height capped at `100dvh` minus a margin, scrolling body. The first field gets focus. Replaces the five hand-copied popup class strings. Multi-field forms on mobile are modal screens with Cancel                                                                         |
| `ConfirmDialog` (AlertDialog) | `ConfirmSheet`  | Asks before a write that can't be taken back in place. Cancel comes first and gets focus. The `destructive` fill is allowed here only. The confirm button uses Button's `pending` state while the write is in flight. A refusal shows as an InlineAlert **inside** it, and it stays open |
| `EvidenceViewer`              | Evidence screen | Close gets focus                                                                                                                                                                                                                                                                         |
| `Drawer` (shell)              | —               | Modal, visible Close. Focus starts on the current section's link and returns to the opener                                                                                                                                                                                               |
| —                             | `Sheet`         | Single decisions and dialog-sized forms. Scrolls, avoids the keyboard, focuses its title, returns focus to its trigger. Its slide follows Reduce Motion                                                                                                                                  |

Every overlay sits on `--scrim`; floating layers use `--popover`, `--elevation` and `--radius`.

**Card is deleted.** The Overview uses headed sections (an `h2` plus whitespace) like every other page.

## Patterns

- **SkipLink** (web, new): the first Tab stop on every shell route, visible only while focused, targets `<main>`.
- **PageHeader** (web, new): one per page. An `h1` (`tabIndex=-1`) that renders before data loads and receives route-change focus; an optional status Badge; a meta line; at most one `default` action. Sets `document.title` to "{Page} · {Competition} · Urban Legends". On mobile the screen header plays this role.
- **Field** (both, new): label, hint, error and counter. On web it wires `aria-describedby` and `aria-invalid` once; on mobile it ties the error to the input and moves focus to it on submit. Replaces `FieldError`, `fieldControl` and the `Field` in `CompetitionDetailsFields`.
- **Facts** (both): a label/value list for a detail page's Details section, two columns from `sm` on web. A real `dl` with `dt`/`dd` on web.
- **InlineAlert** (both, new): `role=alert`, in the four status tones on `-subtle` backgrounds. Form-level, query and action refusals: what happened, what to do, Retry where it makes sense. Takes focus when it appears as the result of an action.
- **StatusLine** (web, new): one polite announcer for the results of what the user just did. Mobile uses `announce()` instead.
- **EmptyState** (both): one sentence and at most one action, no icon or card. Two forms: filtered to nothing ("No Entries match these filters", with clear-filters) and never had any ("No Entries yet", with the page's one action). The mobile full-screen form scrolls.
- **ShowMore** (both, new): moves focus to the first newly loaded row and announces "N more shown"; when nothing is left it becomes an "All N shown" line.
- **ListRow** (both, new): the one row pattern for every list.
  - **Web**: at least `--row-height` (40px), hairline divider, no card. Slots: lead (avatar or rank), a title **link** on the name (the only primary link; the row itself is not clickable), meta, status, and up to two inline `outline` `sm` actions, then an "Actions for {name}" menu. Each inline action's accessible name includes the row's subject.
  - **Mobile**: one `link` stop with a summary label, at least 48pt, up to two inline actions named by subject.
  - Used directly by Entries, Missions, Teams, Inbox, the review queues, Competitions home, Switch Competition and Join requests.
  - **Inbox rows**: the title is a link; following it marks the Notification read, so open-in-new-tab works and the row is announced as a link.
- **Configuration rows**: each Tier or Cap row has an "Actions for {Tier}" menu (`more` IconButton) with Move up, Move down and Remove (destructive). After a move, focus returns to the moved row's trigger; after Remove, to the next row's trigger, else Add.

## Domain components

Only where the layout really differs from ListRow.

- **StandingsRow**: rank, Team name link, "Your team" marker (muted text), points and gap, rank/points/gap in `tabular-nums`. In an `ol`, not a table. Ties share a rank and show "tied" instead of a gap.
- **LedgerRow**: when it happened (the time alone under its posted day's heading; the date too when it happened on another day, or outside a day list), signed points (`tabular-nums`), Basis, a source link, and Reverse (`outline` `sm`, named by its subject).
  - **VOID**: a Reversal and the row it cancels both carry a "VOID" mark ("ANULADO" in PT): `--destructive` text on `--destructive-subtle`, caption, semibold, `--radius-sm`, no icon. It is text, so the cancellation is never colour or strikethrough alone.
  - A **Reversal row** reads "Reversal of {source}" beside VOID and has **no Reverse action**: a Reversal is not reversible.
  - The row it undid has its amount **struck through** (`--destructive` line, 2px) and its VOID mark is a link to its Reversal, named "VOID, reversed: go to its Reversal".
  - Rows are grouped by the day they were posted ([screens.md](screens.md#ledger-grouped-by-day-with-filters)); Entry detail lists an Entry's rows without day headings, each dated.
  - A negative (penalty) Adjustment is reversible like any other Award.
- **EvidencePicker** (both): thumbnails and a count announced through StatusLine or `announce()`. Its remove ✕ is a close IconButton labelled "Remove evidence N", 24px target on web, 48pt on mobile.
- **EvidenceThumbnail** (both): a labelled button or link with the contract focus ring, captioned with its owner on detail pages.
- **ReviewActions** and **ClaimReviewActions**: the points sentence ("Approving awards 20 points (group: 3 of 4).") and then a labelled group. Approve is `default` and **acts at once**, with no dialog, showing Button's `pending` state; an approval is taken back by rejecting it, so it doesn't need a confirm step. Reject is `destructive-outline` and opens a Dialog with a reason Field. A refused approval is an InlineAlert above the group that takes focus. In a review queue the buttons carry `aria-keyshortcuts` (A, R). They appear **only where a single item is in view** (the review pane, a review page), never repeated per row, so principle 5 holds. Queue rows carry no review actions. Amended by [Speed up review: one-action Approve, informative queue rows and keyboard shortcuts](https://github.com/andresatierf/urban-legends-v2/issues/326).
- **LastDecision** (web, review queues): the last decision as a line at the top of the pane, above a hairline, until the next one: "Approved {Team} · {Tier}." with an `outline` `sm` **Undo**, or "Rejected {Team} · {Tier}." with none. Undo rejects the item with a set reason ("Approval undone by the reviewer."), which writes its Reversals, so the item ends up rejected and the Team is told. The line then reads "Approval undone: …", takes focus from the gone button, and is announced. A refused Undo is an InlineAlert under the line. Undo is never a toast action.
- **TeamPoints**: rank and points in `tabular-nums`; wraps at large text.

## Shell

- **Rail** and **SectionLink** (web): flat on `--background`. The active link has an `--accent` tint, `aria-current` and semibold.
- **Phone header** (web): the hamburger is a labelled button, the `Menu` icon plus the word "Menu" (`ghost`, `sm`), with `aria-haspopup="dialog"` and `aria-expanded`. The Competition name truncates here only; the Switcher shows it in full.
- **BottomTabs** (web phones) and the **mobile tab bar**: labels only, equal widths, at least 48px tall; PT labels wrap to two lines; explicit active and inactive tints, and the active tab is marked by weight or an indicator as well as colour.
- **Switcher** (Menu): trigger named "Switch Competition, current: {name}". The status Badge is visual only, not part of the name.
- **InboxBell** (both): lucide `Bell` (no emoji), a caption-size unread count, accessible name "Inbox, N unread", Tooltip on web, Large Content Viewer on mobile. Icon-only where space is short; the web rail shows it with the label "Inbox".
- **LanguageToggle**: a two-segment control. The pressed segment has a `--secondary` fill and semibold, `aria-pressed`, and a `lang` attribute on each segment.
- **UserIdentity** (both): avatar plus name. The name shrinks and wraps. In `full` form it is one accessible stop.

## Toast

- **Web**: restyled Sonner with two variants, `success` and `neutral`: `--popover`, `--elevation`, `--radius`, an icon plus text, no close button and **no actions**. Bottom-right on desktop; on phones bottom-centre above the bottom nav. Alt+T is off; the container label is localised.
- **No error toasts anywhere.** A refusal in a ConfirmDialog or ConfirmSheet is an InlineAlert inside it. A refusal from a one-click action (Accept request, Cancel invite, Mark all read) is an InlineAlert at the top of its section, which takes focus.
- **Mobile has no Toast.** Outcomes are announced through `announce()` and shown in the UI.

## Icons

lucide only, one stroke weight, 16px inline and 20px for navigation and controls. Mobile adds `lucide-react-native` and `react-native-svg` for the InboxBell and the icon-only set.

## Kept, merged, added, deleted

- **Restyled in place**: Button (six variants, four sizes), Badge (five tones), Dialog, AlertDialog → ConfirmDialog, Menu, Combobox, Sonner.
- **New on web**: Select, Checkbox, CheckboxGroup, RadioGroup and Radio, Tooltip, IconButton, TextLink, SkipLink, PageHeader, Field, InlineAlert, StatusLine, Spinner/Loading, ShowMore, ListRow, StandingsRow, LedgerRow, Drawer.
- **New on mobile**: Field, InlineAlert, Loading, ShowMore, TextLink, FieldButton, ListRow, StandingsRow, LedgerRow, the `announce()` helper.
- **Merged**: five popup copies → Dialog; `FieldError` / `fieldControl` / `CompetitionDetailsFields`'s `Field` → Field; `RadioOption` → Radio; `ActionButton` / `LinkButton` → Button / ButtonLink; `InlineRefusal` → InlineAlert; `StatusBadge` / `EntryStatusBadge` / `ClaimStatusBadge` → Badge with the tone mapping.
- **Deleted**: Card; Button sizes `xs`, `icon-xs`, `lg`; error toasts; native `select`, `checkbox` and `radio` on web; the icon-only Configuration buttons; the icon-only hamburger.
