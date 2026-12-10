# Research: Uniwind vs NativeWind for `apps/mobile`

Resolves [#33](https://github.com/andresatierf/urban-legends-v2/issues/33), part of the
[app layouts wayfinder map (#32)](https://github.com/andresatierf/urban-legends-v2/issues/32).
Researched 2026-09-18 against primary sources only: the two libraries' docs sites,
GitHub repositories, release notes and open issues, their npm manifests, Expo's SDK 57
changelog and Tailwind guide, and `apps/web/src/styles.css` in this repo.

## Question

`apps/mobile` is Expo SDK 57 (`expo ~57.0.23`, `react-native 0.86.3`, Metro, new
architecture) and has no styling library yet. `apps/web` is on Tailwind v4 (`^4.3.3`)
with shadcn-style tokens as CSS variables in `apps/web/src/styles.css`. Which
Tailwind-class library should the mobile app use, Uniwind or NativeWind, judged on SDK 57
/ RN 0.86 support, Tailwind v4 compatibility, how a shared token file would be consumed,
dark mode, runtime cost and maintenance signals?

## TL;DR

1. **Only one of them ships a stable Tailwind v4 release today.** Uniwind 1.12.0 (2026-09-04)
   is stable, "supports Tailwind 4 only", and peers on `react-native >=0.81`, `react >=19`,
   `tailwindcss >=4`. NativeWind's stable line, 4.2.7 (2026-09-14), is still Tailwind 3
   (`react-native-css-interop` peers `tailwindcss ~3`) and the release notes explicitly
   preserve "the Nativewind v4 Tailwind 3 configuration". NativeWind's Tailwind 4 path is
   5.0.0-rc.0 (2026-09-13), whose docs say "This is a pre-release version of Nativewind.
   It is not intended for production use."
2. **SDK 57 / RN 0.86.** Both claim it. Uniwind's own monorepo catalog pins
   `expo 57.0.1`, `react-native 0.86.0`, `tailwindcss 4.3.3`. NativeWind 5.0.0-rc.0 is
   "tested" on Expo 57.0.22 / RN 0.86.3 / Tailwind 4.1.12. NativeWind 4.2.7 also claims
   the SDK 57 toolchain, but two open issues bite exactly our setup: #1834 (LogBox UI
   broken on RN 0.86 by `nativewind/babel`) and #1833 (`nativewind/babel` cannot resolve
   the JSX transform under Bun isolated installs). Neither has a maintainer reply.
3. **Token sharing.** Both consume a CSS file with `@theme` and CSS variables, so a shared
   `tokens.css` is possible with either, but the web file as written will not work on
   native with either library: shadcn's `.dark { ... }` block and
   `@custom-variant dark (&:is(.dark *))` are class selectors, and NativeWind v5 rejects
   `:root.dark` on native ("use media queries on native"); Uniwind resolves `dark` through
   `prefers-color-scheme`, which its Metro processor maps to its theme state. Uniwind's
   documented shape is `:root { @variant dark { --color-x: ... } }`; NativeWind v5's is
   `:root { ... }` plus `@media (prefers-color-scheme: dark) { :root { ... } }`, and any
   variable switched at runtime must be listed in `inlineVariables.exclude`. Both parse
   `oklch(...)` (Uniwind via `culori`, NativeWind per its colors doc).
4. **Dark mode.** Uniwind: `Uniwind.setTheme('light' | 'dark' | 'system')`, which calls
   `Appearance.setColorScheme`; no provider; extra named themes via `@variant name` +
   `extraThemes`. NativeWind v5: no library API; use React Native's `Appearance` and
   `useColorScheme`, `expo-system-ui` plus `userInterfaceStyle: "automatic"`, and
   `VariableContextProvider` for runtime variable overrides.
5. **Runtime cost.** Uniwind needs no Babel preset; classNames resolve at runtime through a
   per-theme cache keyed on className + pressed/focused/disabled + scoped variables.
   NativeWind 4 needs `nativewind/babel` + `jsxImportSource`, wraps every element, and
   peers on Reanimated `>=3.6.2`. NativeWind 5 drops the preset and compiles to
   `StyleSheet.create` objects, but `react-native-css` pulls `babel-plugin-react-compiler`
   and `withNativewind` enables "the babel transform that rewrites imports". The only
   published benchmark is Uniwind's own (vendor-run, so discount it): iOS 2,000 views,
   StyleSheet 49 ms, Uniwind 81 ms, NativeWind 4 197 ms, NativeWind 5 258 ms.
6. **Maintenance.** NativeWind: 8,092 stars, 56 open issues, 1.61M weekly downloads, v5 in
   preview/RC for over a year, one primary author. Uniwind: 1,711 stars, 13 open issues,
   592k weekly downloads, monthly minors (1.7 → 1.12 between May and September 2026),
   two main contributors (the Unistyles team), funded by a commercial Pro tier. Uniwind's
   notable open bug is #668: with Tailwind 4.3.3, `ios:`/`android:` variants leak into
   the other platform. It has a proposed fix; it matters only if we use platform variants.

**Recommendation: Uniwind (OSS tier).** It is the only option that is simultaneously
stable, Tailwind 4, SDK 57 tested, Babel-free, and Bun-friendly. Re-evaluate NativeWind
only if 5.x reaches stable and v5's architecture proves out; do not adopt NativeWind 4
because it locks the mobile app to Tailwind 3 while the web app is on 4.

## SDK 57 / RN 0.86 / new architecture support

### Expo's position

Expo, [Tailwind CSS guide](https://docs.expo.dev/guides/tailwind/):

> Standard Tailwind CSS supports only web platform. For universal support, use a library
> such as NativeWind or Uniwind, which allow creating styled React Native components with
> Tailwind CSS.

No preference is expressed. The [SDK 57 changelog](https://expo.dev/changelog/sdk-57)
upgrades to React Native 0.86, bundles Reanimated 4.5 / Worklets 0.10, and says nothing
about styling libraries.

### Uniwind

- `uniwind@1.12.0` manifest: `peerDependencies` `react >=19.0.0`, `react-native >=0.81.0`,
  `tailwindcss >=4`, `metro *`, `@expo/metro-config *`; `dependencies`
  `@tailwindcss/node 4.3.3`, `@tailwindcss/oxide 4.3.3`, `lightningcss 1.30.1`,
  `culori 4.0.2`. Uniwind bundles its own Tailwind engine at 4.3.3 rather than using the
  app's.
- The repo's root `package.json` catalog pins `expo 57.0.1`, `react-native 0.86.0`,
  `react 19.2.3`, `tailwindcss 4.3.3`: SDK 57 is its own dev target.
- Docs: "Works with Expo Go, bare React Native, and monorepo setups"; the OSS tier is
  "Expo Go compatible" (Pro is not: "Uniwind Pro doesn't work with Expo Go").
- Pro compatibility table (1.7.0): React Native 0.81–0.87, Expo SDK 54–57, Reanimated 4
  required. The OSS tier has no separate table; the peer range above applies.
- New-architecture issue seen: #617 (`flex-1` on `<Text>` collapses to zero height with
  Fabric on RN 0.86, uniwind 1.10.0) was closed "unable to reproduce". Nothing else
  architecture-specific is open.

### NativeWind

- Stable `nativewind@4.2.7` depends on `react-native-css-interop@0.2.7`, which peers
  `tailwindcss ~3`, `react >=18`, `react-native *`, `react-native-reanimated >=3.6.2`.
  Release notes: supports the "Expo SDK 57 toolchain while preserving the Nativewind v4
  Tailwind 3 configuration".
- `nativewind@5.0.0-rc.0` peers `tailwindcss >4.1.11` and `react-native-css 3.1.0-rc.0`;
  `react-native-css` peers `react >=19`, `react-native >=0.81`, `@expo/metro-config >=54`,
  `lightningcss >=1.27.0`. Release notes: tested on Expo 57.0.22, RN 0.86.3, React
  19.2.3, Tailwind 4.1.12, Reanimated 4.5.1; "Stable promotion follows RC user feedback
  and verification of the v4 to v5 migration skill against representative applications."
- Open issues that hit our exact stack on v4:
  - [#1834](https://github.com/nativewind/nativewind/issues/1834) LogBox UI breaks on
    RN 0.86 when `nativewind/babel` is present (RN 0.86 moved `LogBoxButton` to
    `Pressable` with a function `style`, which `react-native-css-interop` mishandles).
    Open since 2026-07-01, no maintainer response.
  - [#1833](https://github.com/nativewind/nativewind/issues/1833) `nativewind/babel`
    cannot resolve `@babel/plugin-transform-react-jsx` under Bun isolated installs
    (undeclared dependency). Open, no maintainer response. Workaround: add the plugin to
    the app's devDependencies. This repo uses Bun workspaces.
  - Both are Babel-preset problems, so they do not apply to v5, which removes the preset.

## Tailwind v4 compatibility

|                      | Uniwind 1.12                          | NativeWind 4.2.7     | NativeWind 5.0.0-rc.0                                             |
| -------------------- | ------------------------------------- | -------------------- | ----------------------------------------------------------------- |
| Tailwind major       | 4 only                                | 3 only (`~3` peer)   | 4 (`>4.1.11`), docs pin 4.1.12                                    |
| Config style         | CSS (`@theme`, `@variant`, `@source`) | `tailwind.config.js` | CSS (`@theme`, `@custom-variant`, `@source`, `@plugin`, `@apply`) |
| Tailwind engine used | its own `@tailwindcss/node 4.3.3`     | app's Tailwind 3     | app's Tailwind 4 via PostCSS (`@tailwindcss/postcss`)             |
| Stability            | stable                                | stable               | "not intended for production use"                                 |

Uniwind's quickstart: "Uniwind only supports **Tailwind 4**." Its migration guide from
NativeWind: "Themes are defined in CSS files instead of `tailwind.config.js`", remove the
Babel preset, `tailwind.config.js`, `nativewind.d.ts`, the ThemeProvider and the `vars`
helper.

Uniwind's Tailwind 4.3.3 regression: [#668](https://github.com/uni-stack/uniwind/issues/668)
(open, labelled `bug`, `priority`) says Tailwind 4.3.3 started hoisting variants into a
single `@media` block and Uniwind's processor keeps the platform for only the first rule,
so `ios:`/`android:` classes after the first leak into both platforms. Not present on
4.3.2; reporter offers a PR. Tracked because the web app is on 4.3.3 and Uniwind pins the
same.

NativeWind v5's compiler rejects legacy syntax outright: "Legacy configuration directives
now produce explicit errors instead of being silently ignored"; `:root.dark` "now produce[s]
an error on native".

## Consuming a shared token file

### What the web file does today

`apps/web/src/styles.css`: `:root { --background: oklch(...) ... }`, a `.dark { ... }`
override block, `@custom-variant dark (&:is(.dark *))`, and `@theme inline {
--color-background: var(--background); ... --radius-lg: var(--radius) }`. Dark mode is
class-driven, tokens are two-level (`--background` → `--color-background`), colours are
`oklch`, radii are `calc()` on a `rem` base.

### Uniwind

Documented theming shape ([Style based on themes](https://docs.uniwind.dev/theming/style-based-on-themes),
[Custom themes](https://docs.uniwind.dev/theming/custom-themes)):

```css
@layer theme {
  :root {
    @variant light {
      --color-background: #ffffff;
      --color-foreground: #000000;
    }
    @variant dark {
      --color-background: #000000;
      --color-foreground: #ffffff;
    }
  }
}
```

"`bg-background` automatically resolves to `#ffffff` in light theme and `#000000` in dark
theme." "Every theme must define the same CSS variables." Extra themes are `@variant ocean
{ ... }` plus `extraThemes: ['ocean']` in `withUniwindConfig`.

How the mapping works (source, `packages/uniwind/src/bundler/css-processor/mq.ts`): the
processor walks lightningcss media queries and sets `mq.colorScheme` from
`prefers-color-scheme`, and `mq.platform` from the `ios`/`android`/`native` media types
that `uniwind.css` declares as `@custom-variant ios (@media ios)` etc. At runtime
(`core/native/runtime.ts`) `currentThemeName` starts as `Appearance.getColorScheme()`. So
Tailwind's default `dark` variant (a `prefers-color-scheme` media query) is what Uniwind
keys on; redefining `dark` as a class variant, as the web file does, would break native
theme detection and must stay web-only.

Variables are resolved lazily: `var.ts` compiles `var(--x)` to
`vars["--x"]?.(vars)` with fallback support, and `store.ts` overlays theme vars on a
prototype-chained clone, so the web's two-level `--color-background: var(--background)`
indirection works on native. Colours go through `culori`, which parses `oklch`, and are
emitted as hex/hex8; unknown colour functions fall back to a runtime `rt.parseColor`.
`rem` defaults to 16px (matches web; NativeWind uses 14).

Ordering caveat: [#623](https://github.com/uni-stack/uniwind/issues/623) (open,
`documentation`): a `--color-*: initial` namespace reset imported after `@import "uniwind"`
silently wipes Uniwind's `@theme` block. Import resets before Uniwind.

Runtime overrides: `Uniwind.updateCSSVariables(theme, { '--color-x': ... })`; scoped
themes via context.

### NativeWind v5

[Dynamic themes](https://www.nativewind.dev/v5/guides/themes): variables must be declared
twice, in `@theme` (so utilities exist) and in `:root` (runtime defaults); runtime changes
go through `VariableContextProvider` ("The provider uses React context, so any component
wrapped by it (and its children) will pick up the overridden values"); `vars()` is
deprecated. Any variable that changes at runtime must be excluded from native inlining in
`metro.config.js`: `inlineVariables: { exclude: ["--color-primary", ...] }`.
[Colors](https://www.nativewind.dev/v5/customization/colors) shows `oklch(0.95 0 0)` as a
supported value. [Dark mode](https://www.nativewind.dev/v5/core-concepts/dark-mode):
"Qualified selectors such as `:root.dark` are rejected by the native compiler; use media
queries on native."

### Consequence for a shared token file

Either library needs the token file split into (a) platform-neutral variables under
`:root` with a `prefers-color-scheme`-based dark block and (b) web-only glue (`.dark`
class variant, fonts, `@layer base`). With Uniwind the neutral file is exactly its
documented shape and needs no Metro exclusion list; with NativeWind v5 every dark-switched
variable must also be enumerated in `inlineVariables.exclude`. Whether the web app keeps
class-based dark mode on top of a media-query-based shared file (shadcn's newer
`@custom-variant dark (&:where(.dark, .dark *))` form) is a follow-up to verify in a
spike, not established here. ADR 0005 forbids a shared _component_ package, not a shared
CSS token file; where that file lives is a decision for the map.

## Dark mode

|                 | Uniwind                                                                                                                               | NativeWind 4                                                                                                  | NativeWind 5 RC                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| API             | `Uniwind.setTheme('light'\|'dark'\|'system')`, `useUniwind()` → `{ theme, hasAdaptiveThemes }`                                        | `useColorScheme()` from `nativewind` with `setColorScheme`/`toggleColorScheme`, `darkMode: 'class'` in config | none of its own; `Appearance.setColorScheme('dark'\|'light'\|'unspecified')`, `useColorScheme` from `react-native` |
| Provider        | none                                                                                                                                  | none                                                                                                          | `VariableContextProvider` only for runtime variable overrides                                                      |
| Mechanism       | `prefers-color-scheme` media query mapped to theme state; `setTheme` "automatically calls React Native's `Appearance.setColorScheme`" | class-based or media                                                                                          | media query only on native; `:root.dark` is a compile error                                                        |
| Multiple themes | `@variant name` + `extraThemes`                                                                                                       | `vars()`                                                                                                      | `VariableContextProvider`                                                                                          |
| Expo config     | none stated                                                                                                                           | `userInterfaceStyle: "automatic"`                                                                             | `expo-system-ui` + `userInterfaceStyle: "automatic"`, rebuild native                                               |

## Runtime cost

- **Uniwind OSS**: no Babel preset ("No Babel changes required"). Styles are pre-compiled
  in Metro by lightningcss into a stylesheet of functions; at render time
  `UniwindStore.getStyles` looks up a per-theme `Map` cache keyed on
  className + disabled/focused/pressed + scoped theme/variables, computes on miss and
  subscribes the entry to its dependencies (theme, dimensions, insets) for invalidation.
  1.12.0 moved `withUniwind` and hooks to `useSyncExternalStore`. Pro moves resolution to a
  C++ engine that "inject[s] styles without waking React" and requires Reanimated 4 +
  Nitro Modules; priced $99/seat/year for the first three seats.
- **NativeWind 4**: `nativewind/babel` preset plus `jsxImportSource: 'nativewind'` route
  every JSX element through `react-native-css-interop`; peer `react-native-reanimated
  > =3.6.2`. The 0.86 LogBox breakage (#1834) is a symptom of this global wrapping.
- **NativeWind 5 RC**: "compiles your Tailwind CSS styles into `StyleSheet.create`
  objects" at build time, with "an efficient runtime system that applies the styles";
  Babel preset removed, but `withNativewind`'s `globalClassNamePolyfill` (default `true`)
  "Enables the babel transform that rewrites imports to add `className` support to all
  React Native components", and `react-native-css` depends on
  `babel-plugin-react-compiler`. Reanimated and worklets are "optional recommendations"
  for Expo; animations use Reanimated CSS animations with an accepted Android
  cancellation defect (Reanimated #10507).
- **Benchmark** ([uni-stack/uniwind-benchmarks](https://github.com/uni-stack/uniwind-benchmarks),
  iPhone 17 Pro, release, 2,000 views x10): StyleSheet 49.74 ms, Uniwind Pro 55 ms,
  Unistyles 66 ms, Uniwind 81.36 ms, NativeWind 4 197 ms, NativeWind 5 258.49 ms. Android:
  StyleSheet 60.78 ms, Uniwind 94.14 ms, NativeWind 5 270.19 ms. This is the Uniwind
  team's own benchmark and the site itself says "Benchmarks are subjective"; treat it as
  directional only. NativeWind publishes no counter-benchmark.

## Maintenance signals

Numbers as of 2026-09-18.

|                      | Uniwind (`uni-stack/uniwind`)                                 | NativeWind (`nativewind/nativewind`)                                          |
| -------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Created              | 2025-07-29                                                    | 2022-04-02                                                                    |
| Stars                | 1,711                                                         | 8,092                                                                         |
| Open issues          | 13                                                            | 56                                                                            |
| Weekly npm downloads | 592,164                                                       | 1,612,868                                                                     |
| Latest stable        | 1.12.0 (2026-09-04)                                           | 4.2.7 (2026-09-14), Tailwind 3                                                |
| Pre-release          | none current                                                  | 5.0.0-rc.0 (2026-09-13); previews since at least 5.0.0-preview.4 (2026-05-15) |
| Release cadence      | 1.7 → 1.12 in five monthly minors (May–Sep 2026)              | 4.2.5 → 4.2.7 patches Jun–Sep 2026; v5 preview → RC over ~4 months            |
| Top contributors     | Brentlok 342 commits, jpudysz 71 (Unistyles author), 3 others | marklawlor 1,428, danstepanov 105 (rest are bots)                             |
| Funding              | MIT OSS + commercial Pro tier                                 | MIT OSS                                                                       |
| Licence              | MIT                                                           | MIT                                                                           |

Open blockers relevant to us:

- Uniwind: #668 platform-variant leak on Tailwind 4.3.3 (only if we use `ios:`/`android:`);
  #674 exclusive media-query operators treated as inclusive on native; #623 import-order
  footgun (documentation). Pro-only issues (#667, #672, #518) do not affect the OSS tier.
- NativeWind 4: #1834 (RN 0.86 LogBox), #1833 (Bun isolated installs), #1775
  (`jsxImportSource` forces prod JSX runtime in dev on Expo), #1781 (styles dropped on RN
  primitives in 4.2.3 with `jsxImportSource`). Several older issues are labelled
  "deferred (post-5.0)".
- NativeWind 5: no stable date; the RC's own docs forbid production use.

## Recommendation

Adopt **Uniwind (OSS tier)** for `apps/mobile`.

- It is stable, Tailwind 4 only, developed against Expo 57 / RN 0.86 / Tailwind 4.3.3,
  Expo Go compatible, and needs no Babel preset, which sidesteps both open NativeWind
  issues that target RN 0.86 and Bun isolated installs.
- Its theming model (CSS variables under `:root` + `@variant dark`, resolved through
  `prefers-color-scheme` and `Appearance`) is the closest native analogue to the web
  app's shadcn token file and supports the web file's `--color-x: var(--x)` indirection,
  `oklch` colours and 16px `rem` without translation.
- NativeWind 4 would put mobile on Tailwind 3 while web is on 4; NativeWind 5 is the right
  architecture but is an RC that its authors say is not for production, after more than a
  year in preview.

Guardrails:

- Stay on the OSS tier. Pro adds Nitro Modules + Reanimated 4 native dependencies and a
  per-seat licence for a performance gain we have no evidence of needing.
- Avoid `ios:`/`android:` variants until #668 is fixed, or pin the check when upgrading.
- Import any `--color-*: initial` reset before `@import "uniwind"` (#623).
- Follow the docs' `global.css` placement rules: `cssEntryFile` relative path,
  `withUniwindConfig` outermost in `metro.config.js`, import the CSS in the root
  component (not `index.ts`) for Fast Refresh.
- Split web tokens into a platform-neutral file before sharing; verify in a spike that
  the web app can still do class-based dark mode on top of it. Where the file lives
  (`packages/domain`, a new `packages/tokens`, or duplicated) is for the map to decide;
  ADR 0005 does not forbid sharing CSS tokens, only rendered components.

## Sources

- Expo Tailwind guide: https://docs.expo.dev/guides/tailwind/
- Expo SDK 57 changelog: https://expo.dev/changelog/sdk-57
- Uniwind docs: quickstart https://docs.uniwind.dev/quickstart; theming basics
  https://docs.uniwind.dev/theming/basics; style based on themes
  https://docs.uniwind.dev/theming/style-based-on-themes; custom themes
  https://docs.uniwind.dev/theming/custom-themes; metro config
  https://docs.uniwind.dev/api/metro-config; withUniwind
  https://docs.uniwind.dev/api/with-uniwind; useUniwind
  https://docs.uniwind.dev/api/use-uniwind; supported classNames
  https://docs.uniwind.dev/class-names; monorepos https://docs.uniwind.dev/monorepos;
  troubleshooting https://docs.uniwind.dev/faq; migration from NativeWind
  https://docs.uniwind.dev/migration-from-nativewind; Pro overview
  https://docs.uniwind.dev/pro-version; Pro installation
  https://docs.uniwind.dev/pro/installation; Pro compatibility
  https://docs.uniwind.dev/pro/compatibility; pricing https://uniwind.dev/pricing
- Uniwind source (`main`): `packages/uniwind/package.json`, `packages/uniwind/uniwind.css`,
  `src/bundler/css-processor/{mq,color,var}.ts`, `src/core/native/{store,runtime}.ts`,
  root `package.json` catalog — https://github.com/uni-stack/uniwind
- Uniwind releases and issues: https://github.com/uni-stack/uniwind/releases/tag/v1.12.0,
  issues #617, #623, #668, #674
- Uniwind benchmarks: https://github.com/uni-stack/uniwind-benchmarks
- NativeWind v4 docs: installation https://www.nativewind.dev/docs/getting-started/installation;
  platform differences https://www.nativewind.dev/docs/core-concepts/differences
- NativeWind v5 docs: overview https://www.nativewind.dev/v5; installation
  https://www.nativewind.dev/v5/getting-started/installation; troubleshooting
  https://www.nativewind.dev/v5/getting-started/troubleshooting; migrate from v4
  https://www.nativewind.dev/v5/guides/migrate-from-v4; dynamic themes
  https://www.nativewind.dev/v5/guides/themes; monorepos
  https://www.nativewind.dev/v5/guides/using-with-monorepos; dark mode
  https://www.nativewind.dev/v5/core-concepts/dark-mode; Tailwind CSS
  https://www.nativewind.dev/v5/core-concepts/tailwindcss; functions and directives
  https://www.nativewind.dev/v5/core-concepts/functions-and-directives; colors
  https://www.nativewind.dev/v5/customization/colors; withNativewind
  https://www.nativewind.dev/v5/api/with-nativewind; styled
  https://www.nativewind.dev/v5/api/styled; useColorScheme
  https://www.nativewind.dev/v5/api/use-color-scheme
- NativeWind releases and issues: https://github.com/nativewind/nativewind/releases/tag/5.0.0-rc.0,
  https://github.com/nativewind/nativewind/releases/tag/nativewind%404.2.7, issues #1833,
  #1834, #1775, #1781
- react-native-css: https://github.com/nativewind/react-native-css
- npm registry manifests and dist-tags for `uniwind`, `nativewind`, `react-native-css`,
  `react-native-css-interop`, `tailwindcss`; download counts from
  https://api.npmjs.org/downloads/point/last-week/{uniwind,nativewind}
- GitHub repository metadata (stars, open issues, contributors) via the GitHub API
