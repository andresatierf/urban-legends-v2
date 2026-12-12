---
status: accepted
---

# Paraglide JS for i18n, with bare `en`/`pt` tags and `User.locale` as the truth

The UI is bilingual, English and Portuguese, on web, mobile and in the push text Convex renders. Messages live in one catalogue, `packages/i18n` (`@urban-legends/i18n`), compiled by **Paraglide JS** (`@inlang/paraglide-js`) into one typed function per message. The compiled output is committed, like `packages/backend/convex/_generated`. Web, mobile and backend import the same functions, so a renamed key fails typecheck in all three at once. Each function accepts a per-call `{ locale }`, which is how Convex renders push text with no request context.

The more expensive decision is the **locale contract**, since reversing it means migrating data:

- **Bare tags `en` and `pt`**, no region. They are what `User.locale`, the web cookie, device storage and every Convex `{ locale }` call hold. Regional _formatting_ is `Intl`'s job, not a second catalogue.
- **`User.locale` is the truth.** Resolution runs `User.locale` → a local mirror (a `locale` cookie on web, device storage on mobile) → the browser or device preference → `en`. The mirror exists so the first client render is in the right language before Convex answers; the switch writes both. The web renders client-side only (ADR-0010), so the browser preference is `navigator.languages` and there is no `paraglideMiddleware`. The one compiled strategy all three runtimes share is `["cookie", "preferredLanguage", "globalVariable", "baseLocale"]`: web reads the cookie, mobile sets `globalVariable` from its provider, and Convex passes `{ locale }` per call.
- **No locale in the URL**, so there is one URL per resource.
- **Identical key sets in both catalogues**, enforced by the i18n package's `codegen`, which gates `typecheck`, `test` and `build` locally through turbo's `^codegen` (and CI, once it exists). A missing key fails the build instead of silently falling back to English. If a real translation backlog ever appears, this rule can be relaxed.

Language is stored on the person and theme on the device (ADR-0008). That asymmetry is deliberate: language has to reach the server because push text is rendered there; theme never does.

Decided in [i18n approach and language switch placement](https://github.com/andresatierf/urban-legends-v2/issues/41) on the findings of [Research: i18n libraries spanning TanStack Start and Expo](https://github.com/andresatierf/urban-legends-v2/issues/35) ([note](../research/i18n-cross-platform.md)); the runtime was proven by [Spike: Paraglide compiled output on Hermes and in the Convex bundle](https://github.com/andresatierf/urban-legends-v2/issues/55) ([note](../spikes/55-paraglide-runtime.md)) and [Task: confirm Paraglide plurals on a real Hermes device build](https://github.com/andresatierf/urban-legends-v2/issues/56).

## Considered options

- **Paraglide JS** (chosen): official TanStack Start guide (`paraglideMiddleware`, `getLocale()` on `<html lang>`), typed keys by construction, per-call locale, zero-dependency ESM output with no `import.meta` or Node builtins, so it runs on Hermes and in Convex's bundle.
- **i18next**: runs everywhere and was the named fallback, but has no TanStack Start integration, is about 24 KB gzip on web, uses key-suffix plurals and needs a separate typing setup. Not needed: the spikes passed.
- **Lingui**: small runtime and real ICU, but its value is the Babel/SWC macro layer, which Convex's esbuild bundle cannot run.
- **FormatJS / react-intl**: the ICU reference, but no typed message ids, and its hashed-id workflow needs a code transform in every consumer.
- **Rendering push text on the device** so it follows the current language: impossible, because the tray text has to be in the payload.

## Consequences

- **Push text is frozen at send time** in `user.locale ?? "en"`, while the inbox re-renders in the current language. After a language switch the two can disagree. This is accepted, like an email already sent, not a bug to file.
- **Mobile must polyfill `Intl.PluralRules`**: Hermes lacks it, and the first plural throws at render time, which no type check catches. `@formatjs/intl-pluralrules/polyfill-force.js` and the `en`/`pt` locale data (with `.js` extensions) are imported first in the mobile `index.ts` entry, never lazily. Convex's runtime has `Intl` with real `pt` data and needs no polyfill; code still guards with `typeof` because Convex's docs do not promise `Intl`.
- `setLocale()` has no React binding; mobile's i18n provider holds the locale in state and re-renders.
- Compile with `--no-emit-git-ignore` (Paraglide otherwise writes a `*` `.gitignore` into the committed outdir on every compile), and never with `--is-server 'import.meta.env.SSR'` on the shared outdir, which would break Hermes and Convex again. Turbo's `codegen` outputs gain `src/paraglide/**`. `packages/i18n/.gitignore` keeps `project.inlang/cache/`, `project.inlang/.lix/` and inlang's own `project.inlang/.gitignore` out of git.
- **Messages use inlang's format, not ICU.** A plural is an array whose first element carries `declarations`, `selectors` and `match`. ICU syntax compiles without error and renders `undefined other }`, so the `codegen` check also renders every message once and fails on a stray `}`.
- Keys are domain-first and dotted (`entry.*`, `mission.*`, `team.*`, `ledger.*`, `push.*`, `notification.*`, `role.*`, `user.*`, `common.*`, `error.*`), never grouped by screen. Web and mobile use the same key for the same concept.
- Authored data is never translated: Competition, Team and Mission names, Mission criteria, Adjustment reasons, Evidence, and Tier and Preset names. A Preset that needs both languages carries a bilingual label in its data.
- `pt` means European Portuguese, but CLDR's bare `pt` plural rules are Brazilian: they select `one` for zero ("0 membro"), where pt-PT reads "0 membros". So every `pt` plural matches the raw count exactly (`count=1` and `count=*`) and never selects on `count: plural`; `en` keeps the plural selector. A test in `packages/i18n` rejects `: plural` in `messages/pt.json`. This keeps the bare tag (and the data) unchanged; `Intl` date and number formatting for `pt` is unaffected by it.
- Scoring-relevant instants render in the Competition's configured timezone with the zone shown; personal timestamps render in the viewer's zone (`CONTEXT.md`, Flagged ambiguities).
