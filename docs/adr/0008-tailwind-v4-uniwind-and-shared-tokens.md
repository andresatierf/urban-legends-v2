---
status: accepted
---

> Amended by [ADR-0012](0012-shared-tokens-beyond-colour.md): the shared file now carries statuses, focus aliases, elevation, scrim and the type, radius and motion scales; `sidebar-*` and `chart-*` are gone; the font is Atkinson Hyperlegible Next on both apps.

# Tailwind v4 on both apps, Uniwind on mobile, and a shared CSS token package

Both apps style with **Tailwind v4 class names**; on mobile the classes are resolved by **Uniwind** (OSS tier). The design tokens both apps share (the semantic colours `background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring` and their `-foreground` pairs, plus `--radius`, 19 in all, in `oklch`) live in one hand-written file, `packages/tokens/tokens.css`, in the shape `:root { --x: ...; @variant dark { --x: ... } }`. Each app `@import`s it into its own Tailwind entry and keeps its own `@theme inline` mapping (about 20 lines, deliberately duplicated because the two apps map different sets). `sidebar-*`, `chart-*` and font values stay per app; the font token names (`--font-sans` IBM Plex Sans, `--font-heading` Space Grotesk) are the same on both.

**ADR-0005 stands**: `packages/tokens` holds CSS variables only, never components.

Dark mode is a **light / dark / system** choice on both apps, default `system`, stored **per device** and not on the User: `localStorage` on web, applied to `<html>` by a blocking script in the shell's `<head>` before first paint (the web renders client-side only, ADR-0010), on-device storage on mobile restored before `Uniwind.setTheme`. The one shared `@variant dark` block compiles to `:root:where(.dark, .dark *)` on web and to Uniwind's `dark` theme on mobile (Uniwind 1.12 accepts both the class and `prefers-color-scheme`), so the token file needs no per-platform version.

Decided in [Design tokens shared between web and mobile](https://github.com/andresatierf/urban-legends-v2/issues/40) on the findings of [Research: Uniwind vs NativeWind on Expo SDK 57](https://github.com/andresatierf/urban-legends-v2/issues/33) ([note](../research/mobile-tailwind-styling.md)); the file shape was proven by [Spike: shared tokens.css under class-based dark on web and Uniwind on mobile](https://github.com/andresatierf/urban-legends-v2/issues/54) (branch `spike/54-shared-tokens`).

## Considered options

- **Uniwind** (chosen): stable, supports only Tailwind 4, pinned by its own monorepo to Expo 57 / RN 0.86, needs no Babel preset, parses `oklch` and lazy `var()`, `rem` is 16px like the web, `Uniwind.setTheme` with no provider.
- **NativeWind 4**: stable but on Tailwind 3, so the web's v4 tokens would not carry over; open, unanswered bugs on our exact stack (LogBox broken on RN 0.86 by `nativewind/babel`, Babel preset failing under Bun isolated installs); wraps every JSX element through Babel.
- **NativeWind 5**: Tailwind 4, but a release candidate its docs call not for production, rejects `:root.dark` on native, and needs every runtime-switched variable in an exclusion list.
- **A generated theme or hand-duplicated tokens**: a build step or a checklist to keep two copies in sync, where one CSS file both compilers already read does the job.
- **Theme on the User row**: rejected. Theme is cosmetic and depends on the device (a shared tablet, a phone in dark mode). Language is the opposite and does go on the User (ADR-0009); the difference is deliberate.

## Consequences

- Web's `@custom-variant dark` must be `(&:where(.dark, .dark *))`; the old `(&:is(.dark *))` never matches `<html>` itself and the shared tokens would not switch.
- On mobile, `cssEntryFile` must be a **project-relative** path (`"./global.css"`). An absolute path bundles without error and every className silently resolves to nothing.
- `global.css` is imported from the mobile `index.ts` entry, and `apps/mobile` carries a `uniwind-env.d.ts` (`/// <reference types="uniwind/types" />`, `declare module "*.css";`) or `tsc` fails.
- Stay on Uniwind's OSS tier; avoid `ios:` / `android:` variants until Uniwind #668 is fixed.
- Mobile fonts are static weights from `@expo-google-fonts/*`, embedded at build time by the `expo-font` config plugin; no runtime `useFonts`, no variable TTFs (uneven weight-axis support on Android). `userInterfaceStyle` becomes `automatic`.
- Everything on mobile so far was checked by reading the build output; the first build ticket checks the theme toggle once on a device.
