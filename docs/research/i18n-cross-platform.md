# Research: i18n libraries spanning TanStack Start and Expo

Resolves [#35](https://github.com/andresatierf/urban-legends-v2/issues/35), part of the
[app layouts map (#32)](https://github.com/andresatierf/urban-legends-v2/issues/32).
Researched 2026-09-18 against primary sources only: each library's official docs and
GitHub repo, the npm registry, bundlephobia for sizes, the Hermes `IntlAPIs.md`, Metro,
Expo, TanStack Start and Convex docs.

## Question

Which i18n approach works in a TanStack Start (SSR, Vite) web app, an Expo / React Native
app, and inside Convex functions (push notification titles and bodies), from one shared
message catalogue in a workspace package (ADR-0005 allows sharing non-rendered code)?

Constraints: two locales (`en` default, `pt`); a User carries `locale`; push text is
rendered server-side in Convex, ideally from the same catalogue.

## TL;DR

- **Recommendation: Paraglide JS** (`@inlang/paraglide-js` 2.25.4, MIT) with the catalogue
  and compiled output in a new `packages/i18n` (`@urban-legends/i18n`) workspace package.
  It is the only candidate with an official TanStack Start guide, every message compiles
  to a typed function (`m.entryApproved({ team })`), each function takes a per-call
  `{ locale }` so Convex needs no request context, the runtime is plain ESM with zero
  dependencies, and the compile step slots into the existing `codegen -> typecheck` Turbo
  ordering. [S1][S2][S3][S4]
- **Fallback: i18next** (26.4.2, MIT) if the mobile spike fails. Plain JSON catalogues
  import everywhere with no build step, `t(key, { lng })` gives per-call locale, and typed
  keys come from `CustomTypeOptions`. Costs: ~24 KB gzip on web, no official TanStack Start
  integration, and a key-suffix plural convention rather than ICU. [S5][S6][S7]
- Lingui (6.7.0) has the smallest runtime and real ICU, but its ergonomics depend on
  Babel/SWC macros that Convex's esbuild bundling cannot run; the non-macro `i18n._(id)`
  path works but gives up most of what makes Lingui attractive. FormatJS/react-intl
  (12.1.0) is the ICU reference implementation and runs anywhere, but has no typed message
  ids and its recommended workflow (inline `defaultMessage` + hashed ids) fights a
  shared, id-keyed catalogue. [S8][S9][S10][S11]
- Two platform facts constrain every option equally: **Hermes does not implement
  `Intl.PluralRules`** on iOS or Android (only `Collator`, `NumberFormat`,
  `DateTimeFormat`, `getCanonicalLocales`), so the mobile app polyfills it with
  `@formatjs/intl-pluralrules` whichever library wins; and **Convex's runtime docs do not
  list `Intl` at all**, so the first implementation ticket must smoke-test
  `Intl.PluralRules` and `Intl.DateTimeFormat` in a query before relying on them. [S12][S13]
- Metro has resolved `package.json#exports` by default since RN 0.79 and Hermes has no
  `import.meta`, so whatever the shared package emits must be `import.meta`-free ESM or
  CJS. Paraglide's compiled runtime defaults `isServer` to `typeof window === "undefined"`
  (an earlier beta shipped `import.meta.env.SSR` and broke non-Vite consumers, issue
  #445); verify against 2.25.4 output in the spike. [S14][S15][S16]

## Platform facts the decision rests on

### Hermes Intl (Expo SDK 57, RN 0.86)

Hermes `doc/IntlAPIs.md` lists as implemented: `Intl.Collator`, `Intl.NumberFormat`,
`Intl.DateTimeFormat`, `Intl.getCanonicalLocales`, and the locale-aware `String`, `Array`,
`Number` and `Date` prototype methods. `PluralRules`, `RelativeTimeFormat`, `ListFormat`
and `Locale` do not appear. Hermes delegates to the OS ICU rather than bundling its own:
"We decided to consume the Android and iOS platform provided facilities for space
efficiency, but at the cost of some variance in behaviours." Android has
`NumberFormat.prototype.formatToParts`; iOS does not, and iOS lacks `notation: 'compact'`.
[S12] i18next's FAQ states the consequence bluntly: "React Native: the Hermes engine still
does not implement `Intl.PluralRules`, so the polyfill above is required in every React
Native app that uses plurals." [S6] FormatJS's polyfill docs add that the auto-detecting
polyfill "runs very slowly on Android and can slow down your app's startup time by
seconds", so use `@formatjs/intl-pluralrules/polyfill-force.js` plus the `en` and `pt`
locale data. [S13] No Expo SDK 54 to 57 changelog entry changes this.

### Metro

Package exports: "Package Exports support has been enabled by default in Metro since 0.82
(or React Native 0.79)." [S14] `import.meta` is unsupported in Hermes (facebook/hermes
discussion #1540); libraries whose ESM output references it crash with
`"import.meta" is currently unsupported`. Workarounds are `unstable_conditionNames` to
force CJS or `babel-preset-expo`'s `unstable_transformImportMeta`. [S15] JSON imports work
by default. Device locale comes from `expo-localization`'s `getLocales()[0].languageCode`.
[S17]

### TanStack Start

Built on Nitro with an h3-compatible server core; "AsyncLocalStorage ... is central to how
TanStack Start manages server-side context during SSR." Request middleware is
`createMiddleware().server(({ next, context, request }) => ...)`; `getRequest()` and
`getRequestHeader()` come from `@tanstack/react-start/server`. There is no i18n page in
the TanStack Start docs. [S18] TanStack/router issues #4729, #4409 and #5006 warn that
Vite's SSR externalisation can break shared `AsyncLocalStorage` context for npm packages
that rely on it, which matters for any locale-context library. [S18]

### Convex

Queries, mutations and actions run in "a custom JavaScript runtime ... similar to
Cloudflare Workers". Documented globals: `fetch` (actions only), `Blob`, `FormData`,
`Headers`, `Request`, `Response`, `TextEncoder`/`TextDecoder`, `atob`/`btoa`, Web Streams,
Web Crypto, `performance`, plus "process.env, AsyncLocalStorage, AsyncResource". `Intl` is
not mentioned. `"use node"` is available for actions only ("should not contain any Convex
queries or mutations") on Node 20, 22 or 24. Functions are bundled with esbuild, which
"traverse[s] your `convex/` folder and bundle[s] your functions and all of their used
dependencies"; dynamic `import()` throws at runtime in the default runtime; the code size
limit is 32 MiB per deployment. [S19][S20] Push notifications are queued from a mutation
(see `convex-expo-push-notifications.md`), so title and body must be rendered in the
default runtime, not in a `"use node"` action: no Babel, no dynamic imports, and `Intl`
availability unconfirmed.

## The four candidates

|                           | i18next + react-i18next                                                                                         | Lingui                                                                                                                | Paraglide JS                                                                                                                      | FormatJS / react-intl                                                                   |
| ------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Version, license          | 26.4.2 / 17.0.14, MIT                                                                                           | 6.7.0, MIT                                                                                                            | 2.25.4, MIT                                                                                                                       | react-intl 12.1.0 (BSD-3), @formatjs/intl 6.1.0 (MIT)                                   |
| TanStack Start SSR        | No official guide; per-request `createInstance()` + `<I18nextProvider>`, DIY                                    | No official guide (Next.js RSC tutorial uses `cache()` + `setupI18n`)                                                 | **Official guide + example**; `paraglideMiddleware(req, ...)` in `server.ts`, `getLocale()` in `__root.tsx`                       | No official guide; `createIntl(config, cache)` per request + `<RawIntlProvider>`        |
| RN / Metro                | Official FAQ; needs `intl-pluralrules`                                                                          | Official RN tutorial (Expo >= 52); needs `@formatjs/intl-pluralrules` + `intl-locale`; macros run under Metro's Babel | No official guide (opral/monorepo#1827 open); "Paraglide is just JS"; compile via CLI/`compile()`, `strategy: ["globalVariable"]` | Official RN + Hermes polyfill guide (ordered polyfill list)                             |
| Plurals                   | CLDR key suffixes `_one`/`_other` via `Intl.PluralRules`; ICU only via `i18next-icu` + `intl-messageformat`     | ICU MessageFormat, compiled                                                                                           | Own variant syntax (`match` on `plural()` selector, `Intl.PluralRules`); not ICU                                                  | Full ICU: plural, select, selectordinal, skeletons                                      |
| Dates / numbers           | Built-in `{{d, datetime}}` via `Intl` (>= 21.3)                                                                 | `i18n.date()` / `i18n.number()` via `Intl`                                                                            | `number` declarations pass options to `Intl.NumberFormat`; no date helper, call `Intl.DateTimeFormat` directly                    | `formatDate`, `formatNumber`, `formatRelativeTime`, `formatList`                        |
| Type-safe keys            | Opt-in: `CustomTypeOptions.resources` with `as const` JSON; Selector API (`t($ => $.key)`) for large catalogues | Opt-in: augment `Register.messageIds`; requires explicit ids                                                          | **By construction**: one typed function per message, typed params, branded `LocalizedString`                                      | None official; generics type the values, not the ids                                    |
| Bundle (min+gzip)         | core 13.7 KB + react 10.2 KB                                                                                    | core 2.1 KB (no parser)                                                                                               | Only referenced messages ship; docs claim 47 KB vs 205 KB for 200 msgs / 5 locales                                                | @formatjs/intl 13.2 KB incl. parser; ~40% less with `compile --ast` + `no-parser` alias |
| Extraction                | `i18next-cli` (official, replaces `i18next-parser`)                                                             | `lingui extract` -> `.po` -> `lingui compile`                                                                         | None from source: JSON is authored first; Sherlock (VS Code) and Fink edit it; `machine translate` CLI                            | `formatjs extract` (hashed ids) -> `formatjs compile`                                   |
| Runtime switching         | `changeLanguage()`, hooks re-render                                                                             | `i18n.activate()`, `<I18nProvider>` re-renders                                                                        | `setLocale()` reloads the page by default; no React binding, own state wrapper needed                                             | Change `locale`/`messages` props on `<IntlProvider>`                                    |
| Plain TS runtime (Convex) | Yes: 0 deps, inline `resources`, `t(key, { lng: "pt" })`                                                        | Yes via `setupI18n({ locale, messages })._(id)`; macros unavailable                                                   | Yes: `m.key({}, { locale: "pt" })`; zero-dep ESM; `disableAsyncLocalStorage` strips `node:async_hooks`                            | Yes: "no Node.js API dependencies and functions in restricted JavaScript runtimes"      |

Sources per row: [S1][S2][S3][S4] Paraglide, [S5][S6][S7] i18next, [S8][S9] Lingui,
[S10][S11] FormatJS.

### i18next + react-i18next

The catalogue is plain JSON per namespace per locale, loaded inline with `resources`, so
Vite, Metro and esbuild all import it with no loader. `t()` accepts `lng` per call
("override language to use"), and `createInstance()` gives a fully independent instance,
which is the documented SSR pattern; `cloneInstance()` shares the store. Plurals use
`Intl.PluralRules` and since v24 "the Intl API is mandatory: there is no fallback to the
old JSON v3 plural handling anymore." Types: `declare module "i18next" { interface
CustomTypeOptions { resources: { common: typeof en } } }` with the JSON imported `as
const`; v26.3 added `ResourceNamespaceMap` for monorepos and the Selector API exists
because large catalogues caused "OOM errors" under key validation. The official extractor
is now `i18next-cli` ("the recommended tool for all i18next projects"); `i18next-parser`
is unmaintained since 2025-09. [S5][S6][S7] The react-i18next SSR page lists Next.js,
Remix and Gatsby integrations only; TanStack/router discussion #5274 shows TanStack Start
is community territory.

### Lingui

"Messages are compiled at build time by a Babel or SWC plugin," so the runtime is ~2 KB and
ships no parser. Catalogues are `.po` by default, compiled to JS/TS modules by `lingui
compile`. The non-macro path is documented ("Non-macro usage via `i18n._` or `i18n.t`
function calls" is extractable) and `@lingui/core`'s main entry does not pull the macro
plugin, so `setupI18n({ locale, messages })._("entry.approved", { team })` works under
esbuild. The catch: in Convex every message needs an explicit id and a hand-written
descriptor, while the apps use macros, so the two halves of the catalogue are authored
differently. Vite 8 (rolldown) needs `@rolldown/plugin-babel` with
`linguiTransformerBabelPreset`, or the SWC plugin. The RN tutorial requires
`@formatjs/intl-pluralrules` and `@formatjs/intl-locale` and warns the polyfills "can
significantly increase the amount of JS that needs to be required." Typed ids are opt-in
via the `Register` interface. [S8][S9]

### Paraglide JS

`paraglide-js compile` turns `messages/{locale}.json` into "typed ESM functions" under an
`outdir`, either one module per message (`message-modules`, default, best tree-shaking) or
one per locale (`locale-modules`). Compilation is available as a Vite plugin, a CLI ("CLI
compilation is better suited for CI/CD pipelines or projects without a bundler") and a
Node API (`compile({ project, outdir })`). Every function takes an options argument,
`m.greeting({ name }, { locale: "de" })`, documented "for server-side rendering where you
might need to render content in multiple languages". Locale resolution is a `strategy`
array (default `["cookie", "globalVariable", "baseLocale"]`; also `url`,
`preferredLanguage`, `localStorage`, custom). `paraglideMiddleware(request, cb)` takes a
Web `Request` and isolates each request with `AsyncLocalStorage`;
`disableAsyncLocalStorage` "replaces AsyncLocalStorage with a synchronous implementation"
and prunes the `node:async_hooks` import from the emitted server module (changelog, fixes
#539). The TanStack Start guide puts the middleware in `server.ts` and `getLocale()` on
`<html lang>`, and warns to pass the original request to avoid redirect loops. [S1][S2][S3]

Weak spots: no React Native guide (opral/monorepo#1827 is open; a maintainer's answer is
"Because Paraglide is just JS, it's already super easy to integrate into an Expo project"
using `expo-localization` + `setLocale`); `setLocale()` reloads the page by default and
`reload: false` is "a deliberately narrow escape hatch", so on mobile the app owns
re-rendering (a `key={locale}` on the root, or a small store); no source extractor, so a
new string is added to `messages/en.json` first, which Sherlock makes tolerable; the
variant syntax is inlang's own, "inspired by MessageFormat 2.0", not ICU; and there is no
date formatter, so dates go through `Intl.DateTimeFormat` directly. [S4]

### FormatJS / react-intl

The most complete ICU implementation (plural, select, selectordinal, number and date
skeletons, rich-text tags). `@formatjs/intl` "has no Node.js API dependencies and functions
in restricted JavaScript runtimes", and `createIntl({ locale, messages }, cache)` is the
documented non-React entry point; `createIntlCache()` "prevents memory leak". The official
workflow writes `defaultMessage` inline at call sites and derives ids with
`idInterpolationPattern: '[sha512:contenthash:base64:6]'`, then `formatjs extract` and
`formatjs compile` produce `{ id: "message" }` JSON that imports anywhere. That workflow
assumes a Babel/TS/SWC transform in every consumer to inject ids; Convex has none, so the
shared catalogue would need explicit ids everywhere, at which point the library's main
ergonomic advantage is gone and message ids remain untyped. RN needs the ordered polyfill
list (`getcanonicallocales`, `locale`, `pluralrules`, `numberformat`, `datetimeformat`);
`@formatjs/intl` alone is 13.2 KB gzip, reducible with `compile --ast` and the `no-parser`
alias. `@formatjs/swc-plugin` is deprecated in favour of `@swc/plugin-formatjs`. [S10][S11]

## Recommendation

Adopt **Paraglide JS**, with **i18next as the named fallback** if the mobile spike fails.

Why Paraglide over i18next here:

1. The shared-package constraint favours a compiler. Paraglide emits dependency-free ESM
   that Vite, Metro and esbuild all consume as ordinary TypeScript from a workspace
   package; the per-call `{ locale }` argument means Convex never touches middleware,
   `AsyncLocalStorage` or a global. i18next also works, but needs an instance created and
   initialised in each runtime and gives typed keys only through declaration merging.
2. TanStack Start is a first-class target with an official guide and example. Every
   other candidate leaves SSR request isolation to us.
3. With two locales and a small catalogue, Paraglide's weaknesses are cheap: no extractor
   matters little when `en.json` is the source of truth anyway; the variant syntax only
   has to cover `one`/`other` for both `en` and `pt`; the missing React binding is a
   `key={locale}` at the mobile root, because locale is a profile setting, not a toggle
   users flip mid-screen.
4. Type safety is by construction: a renamed key fails `typecheck` in web, mobile and
   backend at once, which is exactly the guarantee ADR-0004 gives for the Convex API.

Why not the others: Lingui's value is the macro layer, which the Convex bundle cannot use,
so the catalogue would be authored two ways; FormatJS has no typed ids and its id-hashing
workflow needs a transform in every consumer.

### Shape of `packages/i18n` (`@urban-legends/i18n`)

```
packages/i18n/
  package.json              name @urban-legends/i18n, type module, zero runtime deps
  project.inlang/
    settings.json           baseLocale "en", locales ["en","pt"], messageFormat plugin
  messages/
    en.json                 source of truth, edited by hand or via Sherlock
    pt.json
  src/
    index.ts                re-exports m, locales, baseLocale, Locale type, isLocale
    paraglide/              generated by `codegen`; committed like convex/_generated
      messages.js  runtime.js  server.js  messages/*.js
  scripts (package.json):
    codegen:   paraglide-js compile --project ./project.inlang --outdir ./src/paraglide --emit-ts-declarations
    typecheck: tsc --noEmit
```

- `exports`: `"."` -> `./src/index.ts` (messages + runtime; safe for Metro and Convex),
  `"./server"` -> `./src/paraglide/server.js` (middleware; web server only, the only
  module that imports `node:async_hooks`). Compile with `outputStructure:
  "message-modules"` for tree-shaking and `emitTsDeclarations: true` so `tsc --noEmit`
  in the consuming packages sees the types without running the compiler.
- Turbo: add `codegen` for this package so it runs before `typecheck` and `build`,
  matching `packages/backend`. Commit the output for the same reason `_generated/` is
  committed: Metro and `convex dev` need the files present on a fresh clone.
- `Locale` is derived from the generated `locales` tuple and used for the Convex schema
  field (`v.union(v.literal("en"), v.literal("pt"))`), so the schema and the catalogue
  cannot drift.
- Web (`apps/web`): `paraglideVitePlugin` pointed at the same `project` and `outdir` for
  HMR in dev; `strategy: ["cookie", "preferredLanguage", "baseLocale"]` (no `url`
  strategy, because the locale is per user, not per page, and localised URLs are not a
  requirement); `paraglideMiddleware` in `server.ts`; `<html lang={getLocale()}>` in
  `__root.tsx`; after sign-in, set the cookie from `user.locale`.
- Mobile (`apps/mobile`): import `@formatjs/intl-pluralrules/polyfill-force.js` plus
  `locale-data/en` and `locale-data/pt` in `index.ts` before anything else; `strategy:
  ["globalVariable", "baseLocale"]`; on start, `setLocale(user.locale ??
  getLocales()[0].languageCode, { reload: false })` and `key={locale}` on the root
  component to re-render.
- Backend (`packages/backend`): `m.pushEntryApproved({ team }, { locale: user.locale ??
  "en" })` inside the mutation that queues the push. No middleware, no `setLocale`.

### Spike checklist before the implementation tickets (#41, #42)

1. Convex default runtime: log `typeof Intl.PluralRules` and `typeof Intl.DateTimeFormat`
   in a query. If absent, add `@formatjs/intl-pluralrules/polyfill-force.js` to the
   backend's i18n entry and keep date formatting out of push text (or format in the app).
2. `bun run codegen` in `packages/i18n`, then `grep -r "import.meta\|async_hooks"
   src/paraglide` and confirm only `server.js` hits.
3. Metro: `expo start` with a message rendered from `@urban-legends/i18n` and a plural in
   `pt`; confirm no `import.meta` error and correct `one`/`other` with the polyfill.
4. Web: SSR two concurrent requests with different cookies and confirm no locale leak.

If step 2 or 3 fails and the fix is not a compiler option, switch to i18next with the same
package boundary: `messages/{locale}.json` becomes `resources`, the package exports a
`createI18n(locale)` factory and the `Locale` type, and Convex calls `t(key, { lng })`.

## Sources

- [S1] Paraglide JS docs: `https://paraglidejs.com/` (typed ESM functions, size claims),
  `https://paraglidejs.com/compiler-options` (`strategy` default, `outputStructure`,
  `emitTsDeclarations`, `disableAsyncLocalStorage`, `isServer` default),
  `https://paraglidejs.com/compiling-messages` (Vite plugin, CLI, `compile()` API),
  `https://paraglidejs.com/basics` (`m.key(params, { locale })`, bracket access,
  `LocalizedString`), `https://paraglidejs.com/variants` and
  `https://paraglidejs.com/strategy`.
- [S2] `https://paraglidejs.com/tanstack-start` and
  `https://github.com/opral/paraglide-js/tree/main/examples/tanstack-start`;
  `https://github.com/opral/paraglide-js/blob/main/docs/middleware.md` (Web `Request`,
  AsyncLocalStorage, TanStack redirect-loop warning).
- [S3] npm `https://registry.npmjs.org/@inlang/paraglide-js/latest` (2.25.4, MIT);
  Paraglide changelog entry pruning `async_hooks` when disabled (fixes #539).
- [S4] `https://github.com/opral/monorepo/issues/1827` (Expo guide request, open),
  `https://github.com/opral/paraglide-js/issues/551` (RN directory listing),
  `https://github.com/opral/paraglide-js/issues/445` (`import.meta.env.SSR` in
  `runtime.js`, beta.27), `https://github.com/opral/paraglide-js/issues/302`
  (`defineSetLocale`); `https://inlang.com/m/reootnfj/plugin-inlang-messageFormat`
  (JSON per locale, "inspired by MessageFormat 2.0").
- [S5] npm `https://registry.npmjs.org/i18next/latest` (26.4.2, MIT),
  `https://registry.npmjs.org/react-i18next/latest` (17.0.14); bundlephobia sizes for
  `i18next`, `react-i18next`, `i18next-icu`.
- [S6] i18next docs: `https://www.i18next.com/how-to/faq` (Hermes and `Intl.PluralRules`,
  v24 removal of `compatibilityJSON: 'v3'`),
  `https://www.i18next.com/translation-function/plurals`,
  `https://www.i18next.com/translation-function/formatting` (>= 21.3 `Intl` formatters),
  `https://www.i18next.com/translation-function/essentials` (`lng` option on `t`),
  `https://www.i18next.com/overview/api` (`createInstance`, `cloneInstance`),
  `https://www.i18next.com/overview/typescript` (`CustomTypeOptions`, Selector API,
  `ResourceNamespaceMap`), `https://www.i18next.com/how-to/extracting-translations`
  (`i18next-cli` recommended).
- [S7] `https://react.i18next.com/latest/ssr` (framework list, `useSSR`);
  `https://github.com/TanStack/router/discussions/5274`.
- [S8] Lingui docs: `https://lingui.dev/introduction` (compile-time, ~2 kB runtime),
  `https://lingui.dev/ref/core` (`setupI18n`, `i18n._`, `activate`, `load`),
  `https://lingui.dev/guides/message-extraction` (non-macro `i18n._` extraction),
  `https://lingui.dev/ref/vite-plugin`, `https://lingui.dev/tutorials/react-rsc`
  (per-request via `cache()`), `https://lingui.dev/tutorials/react-native` (polyfills),
  `https://lingui.dev/guides/explicit-vs-generated-ids` (`Register.messageIds`),
  `https://lingui.dev/blog/2026/04/22/announcing-lingui-6.0`.
- [S9] npm `@lingui/core@6.7.0` (`exports` `.` and `./macro`, `sideEffects: false`,
  peer `react ^16.14 || ^17 || ^18 || ^19` on `@lingui/react`); bundlephobia 2.1 KB gzip.
- [S10] FormatJS docs: `https://formatjs.github.io/docs/intl/` ("no Node.js API
  dependencies", `createIntl`), `https://formatjs.github.io/docs/react-intl/api/`
  (`createIntlCache`, `RawIntlProvider`),
  `https://formatjs.github.io/docs/core-concepts/icu-syntax/`,
  `https://formatjs.github.io/docs/getting-started/message-extraction`
  (`idInterpolationPattern`), `https://formatjs.github.io/docs/guides/advanced-usage/`
  (`compile --ast`, `no-parser` alias, ~40% smaller),
  `https://formatjs.github.io/docs/guides/runtime-requirements/` and
  `https://formatjs.github.io/docs/polyfills/intl-pluralrules/` (ordered RN polyfills,
  `polyfill-force.js`, slow detection on Android).
- [S11] npm `react-intl@12.1.0` (BSD-3, peer `react >=18`), `@formatjs/intl@6.1.0`,
  `intl-messageformat@12.1.0`, `@formatjs/cli@6.16.30`, `@formatjs/swc-plugin` deprecation
  notice; bundlephobia `@formatjs/intl` 13.2 KB gzip.
- [S12] `https://github.com/facebook/hermes/blob/main/doc/IntlAPIs.md`;
  `https://github.com/facebook/hermes/issues/1462` (`Intl.PluralRules`, open);
  `https://reactnative.dev/blog/2022/07/08/hermes-as-the-default` (iOS Intl in 0.70).
- [S13] FormatJS `Intl.PluralRules` polyfill page, see [S10].
- [S14] `https://metrobundler.dev/docs/package-exports/`.
- [S15] `https://github.com/facebook/hermes/discussions/1540` (`import.meta`),
  `https://github.com/pmndrs/zustand/issues/1967`, `https://github.com/pmndrs/jotai/issues/3041`.
- [S16] Paraglide issue #445, see [S4]; `isServer` default, see [S1].
- [S17] `https://docs.expo.dev/guides/localization/` (`getLocales()`).
- [S18] `https://tanstack.com/start/latest/docs/framework/react/guide/middleware`,
  `https://tanstack.com/start/latest/docs/framework/react/guide/server-functions`,
  `https://tanstack.com/start/latest/docs/framework/react/guide/hosting`;
  `https://github.com/TanStack/router/issues/4729`, `#4409`, `#5006`.
- [S19] `https://docs.convex.dev/functions/runtimes` (globals list, `"use node"`, Node
  20/22/24).
- [S20] `https://docs.convex.dev/functions/bundling` (esbuild, dynamic import, external
  packages), `https://docs.convex.dev/production/state/limits` (32 MiB code size).
