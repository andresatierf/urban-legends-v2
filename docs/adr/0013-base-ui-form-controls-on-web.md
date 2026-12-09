---
status: accepted
---

# Base UI Select, Checkbox and Radio replace the native form controls on web

On web, every native `<select>`, `<input type="checkbox">` and `<input type="radio">` is replaced by Base UI's **Select**, **Checkbox / CheckboxGroup** and **RadioGroup / Radio**, restyled to the design spec ([`docs/design/components.md`](../design/components.md)). Base UI **Combobox** stays for the timezone picker. Native controls are not used for these jobs anywhere in `apps/web`. Mobile is unaffected: its choices are its own `radio` and `checkbox` pressables (ADR-0005).

Decided on the [design system map](https://github.com/andresatierf/urban-legends-v2/issues/238), in [Component inventory: components, variants and states](https://github.com/andresatierf/urban-legends-v2/issues/248), grounded in [Research: WCAG 2.2 AA coverage in Base UI and React Native](https://github.com/andresatierf/urban-legends-v2/issues/240).

## Why

- **One focus and highlight treatment.** The keyboard contract puts the same 2px ring on every control and an inset ring on highlighted items. A native select's option list cannot be styled at all, so its highlight follows the OS, and its look differs per browser and theme.
- **Dark theme and tokens.** Native popups ignore `--popover`, `--elevation` and the navy dark ground; Base UI's render in the app's own layers.
- **Base UI already carries the semantics.** Roles, ARIA and the APG keyboard model (arrows, Home/End, typeahead, Esc) come with the primitives, as for Menu and Dialog today, so the switch costs styling, not accessibility work.
- **Labels and descriptions.** Radio options carry a label and a description below them; a Checkbox row is a full-label click target at least 24px tall.

## Considered options

- **Base UI controls** (chosen).
- **Native controls, styled where possible**: the most robust on mobile browsers and with assistive tech, and free; but the open list and its highlight can't follow the spec, and checkboxes and radios need `appearance: none` re-implementations anyway.
- **Mix: native `select`, Base UI choices**: two models of focus and highlight on one form.

## Consequences

- Do not "simplify" back to native controls; a change here supersedes this ADR.
- On touch browsers the Select popup is Base UI's, not the OS picker. Its target sizes and scrolling follow the spec (≥ 24px items, popup capped to the viewport).
- Form libraries bind through Base UI's controlled `value` / `onValueChange`, not native `onChange`; hidden inputs carry the `name` for form submission.
- axe covers an open Select and Combobox in each theme ([`docs/design/enforcement.md`](../design/enforcement.md)).
