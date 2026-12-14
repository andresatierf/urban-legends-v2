# Design principles

The brief: **modern, clean, quiet**. Accessible, fully keyboard navigable, light and dark. Nothing extraneous: every element earns its place.

Quiet means the content (Competitions, Entries, Missions, the Ledger) carries the page and the interface recedes. Each principle below is a rule with its reason and a check a reviewer or a tool can apply. A design that breaks a rule needs a written reason, not a feeling.

These principles apply to web and mobile alike; where a platform differs, the rule says so. They are the brief the visual direction is judged against. Concrete values (hues, typefaces, shadow and spacing tokens) are fixed by the visual direction and the token set ([`tokens.md`](tokens.md)), not here.

## 1. Elevation: flat in the page, one shadow for what floats

- **Rule**: surfaces that sit in the page (cards, panels, list rows, tables) have no shadow. Only layers that float above the page (popover, menu, select list, dialog, sheet, toast) get elevation, from a single elevation token: a soft shadow in light; in dark, a lighter surface step (shadows don't read on dark).
- **Why**: shadows on in-page surfaces add depth that means nothing.
- **Check**: no `shadow-*` utility outside the floating-layer components; one elevation token in `tokens.css`.

## 2. Separation: whitespace first, hairlines where structure needs them

- **Rule**: group with whitespace and alignment. Use a 1px border only where whitespace can't do the job: inputs, tables, list rows, and the edge of a floating layer. No card inside a card.
- **Why**: every line is visual noise unless it carries structure.
- **Check**: no nested card components; field and control borders meet 3:1 contrast against their background (WCAG 1.4.11) in both themes.

## 3. No decoration

- **Rule**: no gradients, blur, glass, glow, texture or pattern. The one exception is the scrim behind modal layers: a solid translucent tone, no blur.
- **Why**: decoration that carries no information is extraneous by the brief.
- **Check**: no `bg-gradient-*`, `backdrop-blur-*` or gradient/filter CSS in app code.

## 4. Colour means something

- **Rule**: colour carries meaning only. One **accent** hue marks what is interactive or selected: primary actions, links, focus, selection. **Status** colours (success, warning, danger, info) mark state. Everything else is neutral. Colour never decorates, and is never the only signal: status always pairs with an icon or text. Teams are identified by name, never by colour.
- **Why**: when colour is rare, it is read.
- **Check**: every non-neutral colour in a screen maps to the accent or a status token; no status shown by colour alone (WCAG 1.4.1).

## 5. One primary action per view

- **Rule**: a view has at most one filled primary button; others are secondary, outline or ghost. A dialog is its own view. Destructive actions are not filled by default; the danger colour appears on the confirm step.
- **Why**: the eye should find the next step without searching.
- **Note**: a confirm step is for writes that can't be taken back in place. A decision that can be undone where it was made acts in one step and offers Undo (Approve in the review queues), so the primary action is one press, not a press plus a dialog. Amended by [Speed up review: one-action Approve, informative queue rows and keyboard shortcuts](https://github.com/andresatierf/urban-legends-v2/issues/326).
- **Check**: review question: count filled primaries per view and per dialog.

## 6. Icons: labels by default

- **Rule**: an icon goes with a visible label. Icon-only is allowed only for a fixed set of universal controls: close, more (overflow), back, theme toggle, show/hide password, and the Inbox bell where there is no room for its label (the phone header and the mobile header; the web rail labels it "Inbox"). Each icon-only control has an accessible name (`aria-label` on web, `accessibilityLabel` on mobile) and, on web, a tooltip. One icon set (lucide), one stroke weight, two sizes: 16 inline, 20 for navigation and controls. No icons as decoration in headings or empty states.
- **Why**: an unlabelled icon is a guess, especially across PT and EN.
- **Amended** by [Component inventory: components, variants and states](https://github.com/andresatierf/urban-legends-v2/issues/248): the Inbox bell joined the set.
- **Check**: every icon-only control is in the allowed set and has an accessible name; no other icon sizes.

## 7. Spacing: one scale, one density

- **Rule**: a 4px grid and a small spacing scale (4, 8, 12, 16, 24, 32, 48). Spacing shows belonging: tight within a group, loose between groups. One density: comfortable on web, roomier on mobile where touch targets demand it. No compact mode. Lists and tables share one row rhythm across screens.
- **Why**: a consistent rhythm makes structure legible without lines.
- **Check**: no off-scale spacing values (arbitrary `p-[…]`, `gap-[…]`); same row height for every list and table.

## 8. Type: five sizes, two weights

- **Rule**: five sizes: caption (~12), body (~14), emphasised body (~16), title (~20), page heading (~28). Two weights: regular and semibold. Hierarchy comes from size, weight and tone (foreground vs muted), never from colour or all-caps. Sentence case everywhere. Tabular numerals for points, ranks and counts.
- **Why**: fewer steps make each one mean something; tabular figures keep columns of points aligned.
- **Check**: type scale tokens are the only sizes used; no `font-medium`, `font-bold` or `uppercase`; points, ranks and counts use `tabular-nums` (`fontVariant: ['tabular-nums']` on mobile).

## 9. Motion only where a change would otherwise jump

- **Rule**: animate only state changes that would otherwise read as a jump: overlays opening and closing, disclosure and accordion expand, toasts in and out, press feedback on a control. Two durations (fast 120ms, base 200ms) and one ease-out curve. No page transitions, no stagger, no animation on content load. Under reduced motion (`prefers-reduced-motion` on web; the OS setting read explicitly on mobile, since Uniwind does not), movement is removed and only opacity changes remain.
- **Why**: motion draws the eye; it should only do so when something changed.
- **Check**: durations and easing come from motion tokens; every animation has a reduced-motion path.

## 10. Loading: nothing for fast, quiet for slow, keep what you have

- **Rule**: on first load, show nothing for ~300ms, then a single quiet indicator (spinner or "Loading…" text) where the content will be. No skeletons or shimmer. On refetch or mutation, keep the previous content visible; a pending button shows its own state without changing size.
- **Why**: most Convex queries resolve fast enough that any indicator is a flash.
- **Check**: no skeleton components; loading indicators are delayed; pending buttons keep their width.

## 11. Empty states: one sentence, at most one action

- **Rule**: an empty state is a sentence saying what is empty (and why, if not obvious), plus at most one action, inline where the content would be. No icon, no illustration, no card. Filtered-to-nothing reads differently from never-had-any ("No Entries match these filters" vs "No Entries yet").
- **Why**: an empty state is information, not an occasion.
- **Check**: review question per list: both empty variants exist and match this shape.

## 12. Errors: where they happen, saying what to do

- **Rule**: field errors sit inline under the field, linked by `aria-describedby`, shown on submit and then kept live; they are announced. Form-level and query errors are an inline alert in place of the content: what happened, what to do, and a retry where it makes sense. Toasts report the outcome of an action the user just took, never an error they must act on; success gets a toast only when its result isn't already visible. No error codes or stack text shown to users.
- **Why**: an error the user must act on has to stay where they can act.
- **Check**: no error-only toasts for actionable failures; every field error is programmatically linked and announced.
