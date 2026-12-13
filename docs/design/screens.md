# Screens

How each screen family applies the Coupon language and the [component inventory](components.md), on web and mobile. Decided in [Prototype: per-screen direction for each screen family](https://github.com/andresatierf/urban-legends-v2/issues/255). Everything not listed here follows [`components.md`](components.md), [`tokens.md`](tokens.md) and [`principles.md`](principles.md). Screen trees and navigation are in [`docs/layouts/`](../layouts/) and stand.

## Prototypes

Throwaway branches, never merged; open them to see the decisions below rendered.

| Prototype                                     | Branch                                                                                                           | Run                                                                                                                                 |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Visual direction (Coupon vs the alternatives) | [`prototype/visual-direction`](https://github.com/andresatierf/urban-legends-v2/tree/prototype/visual-direction) | `bun run dev:web`, any route, `?variant=coupon`; `T` toggles the theme                                                              |
| Screen families, web                          | [`prototype/screen-families`](https://github.com/andresatierf/urban-legends-v2/tree/prototype/screen-families)   | `bun run dev:web`, open `/prototype/screens`; ←/→ variants, `S` data state, `T` theme, `L` language                                 |
| Screen families, mobile                       | same branch                                                                                                      | `cd apps/mobile && bunx expo start --web --port 8099`, open `/prototype-screens` (or deep-link `urbanlegends:///prototype-screens`) |

The chosen variants: Lists **B** (grouped by status) for your own work and **A** (flat with filters) otherwise, Detail **A** (one column), Forms **B** (side labels) and **C** (short form as dialog), Review **B** (split pane), Standings **B** (your team pinned), Ledger **B** (grouped by day).

## Every family

- **States**: the PageHeader `h1` renders in every state. Loading and error sit below it: loading shows nothing for 300ms, then one quiet indicator; error is an InlineAlert with Retry. Empty is a one-sentence EmptyState in two forms: filtered to nothing (with clear-filters) and never had any (with the page's one action). Detail pages have no empty state; a missing record is the not-found page.
- **Page column**: `max-w-3xl` for lists, details and forms; two-pane review pages widen to `max-w-5xl`.
- **PT and large text**: heights are `min-h` and labels wrap. Long Team and Entry names wrap, never truncate; the one exception is the phone header's Competition name, which the Switcher shows in full. 200% text is checked with browser zoom, which reflows across breakpoints.

## Lists: grouped for your own work, flat with filters otherwise

- **Lists of the viewer's own work** (the Team's Entries, on web and mobile) use headed status sections: **Needs your part**, **Waiting for review**, **Done**.
  - An empty section is left out.
  - Only Done shows status Badges; the other headings already say the status.
  - Needs-your-part rows carry an inline `outline` "Confirm my part", named by its subject in `aria-label` with a short visible label.
  - ShowMore appears only under Done.
- **Cross-cutting lists** (Missions, Teams, Competitions home, Inbox, Admin users) are flat ListRows under labelled filter Selects, then ShowMore. On mobile the filters are a FieldButton that opens a Sheet of radios.
- **No column layout.** Rows stay ListRows; columns stacked to about four lines per row on phones.

## Detail pages: one column

Team, Entry, Mission, MissionClaim.

- **Anatomy**: a back TextLink to the parent list; the PageHeader (`h1`, status Badge, a meta line "Team · when", the one `default` action, e.g. "Confirm my part"); then headed sections in order **Details**, **Roster**, **Evidence**, **History**. Details is a Facts list, two columns from `sm`. History is plain time-and-text rows.
- **Evidence has its own section.** Roster rows show only the person and their confirmation ("Confirmed today, 08:02" / "Waiting for their part", muted text). All Evidence sits in one grid of EvidenceThumbnails, each captioned with its owner. A MissionClaim's own Evidence goes in the same section.
- **Mobile**: the same order, with the one primary action in a **pinned footer** above the safe area. The scroll view pads its bottom by the footer's height; the footer's label wraps at large font scales and is not scale-capped; it comes after the content in focus order.
- An Entry the viewer still owes a part on is always `incomplete` (warning); it becomes `pending` only once every Participation is fulfilled. Detail pages and lists are built around that.

## Forms: sections with side labels; short forms in a dialog

- **Page forms** are sections (named per form, e.g. **What**, **When**, **Who**, **Proof**), each with a heading and a one-line reason. From `lg`, the heading and reason sit in a left column and the Fields on the right, with a hairline between sections; below `lg` they stack.
- **Actions** come at the end: the `default` submit, then a `secondary` Cancel. Submit is never disabled for validation; on submit, focus goes to the first invalid Field. A server refusal is an InlineAlert above the actions and takes focus.
- **Page or dialog**: a form is an `md` Dialog when it has **four fields or fewer, no Evidence, and no choice that changes the form**; otherwise it is a page. So Post adjustment is a dialog; Record entry, MissionClaim, MissionForm and Create competition are pages. Create Team stays a page although it is dialog-sized: it is a route that two pages link to and that sign-in returns a signed-out viewer to, which a dialog can't be.
- **Mobile**: page forms are modal screens with Cancel and stacked sections; dialog-sized forms are Sheets.

## Review queues: split pane

Entries and MissionClaims share the anatomy.

- **Desktop** (`lg` and up): the queue on the left, compact rows oldest first. Each row's title reads "{Team} · {Tier} · +{points}" (a claim: "{Team} · {Mission} · +{points}"), and its meta line reads "Waiting 2 hr" and the Evidence count. The selected row carries `aria-current`; **rows carry no review actions**. Under the queue, a hint line lists the shortcuts ([`accessibility-web.md`](accessibility-web.md#review-queue-shortcuts)). The selected item on the right: its heading with the Team and when under it, its Evidence, the facts the heading doesn't already say (the roster; a claim's Mission, when it was claimed and its linked Entries), then ReviewActions: the points sentence, then Approve (`default`, the only filled primary on the view, acting at once) and Reject (`destructive-outline`, opening a reason Dialog).
- **Phones and mobile**: the queue is a list; each item opens its own page with the same content and ReviewActions.
- **After a decision** the next item opens, the number left is announced, and the decision takes the top of the pane as the LastDecision line; an approval offers Undo there ([`components.md`](components.md#domain-components)). Amended by [Speed up review: one-action Approve, informative queue rows and keyboard shortcuts](https://github.com/andresatierf/urban-legends-v2/issues/326).

## Standings: your team pinned

- A one-line lead sentence under the `h1` ("Your team is 3rd (tied with Quinta-feira Sem Elevador), 115 points behind Data Platform Runners"), with a link that jumps to the Team's row.
- Then the `ol` of StandingsRows. Ties share a rank and show "tied" instead of a gap.
- An ended Competition's `h1` reads "Final standings". Spectators and other non-Players get no lead sentence.
- **Per-member points live on the Team page**, not in Standings.

## Ledger: grouped by day, with filters

- PageHeader "Ledger" with "Post adjustment" (`default`, opens the dialog).
- Team and Source filter Selects; Source is all, Entries, Missions, Adjustments or Reversals.
- LedgerRows under **day headings** ("Today", "Yesterday", "Mon 14 Apr"), newest first, each heading with a muted "Net ±N" for the day. Rows show the time only. Then ShowMore.
- **Reversals**: a Reversal row reads "Reversal of {source}" and has no Reverse action. The row it undid shows "Reversed" as muted text, linking to its Reversal. A negative Adjustment can still be reversed.

## Shell

A flat rail on `--background` with an `--accent`-tinted active link; the Inbox with its label in the rail footer and as the bell in the phone header; a labelled "Menu" button in the phone header; labels-only bottom tabs that wrap in PT; a modal drawer on `--scrim`. Details in [`components.md`](components.md#shell).

## Left to build issues

- **Mobile icons**: add `lucide-react-native` and `react-native-svg` for the InboxBell and the icon-only set.
- **Expo web**: Uniwind 1.12 needs a resolver shim to render on Expo web. Only relevant if Expo web is used for checks.
- **On-device checks**: the largest font scale, Sheet focus and the pinned footer at large text are confirmed by the on-device pass ([`enforcement.md`](enforcement.md#mobile-on-device-pass)).
